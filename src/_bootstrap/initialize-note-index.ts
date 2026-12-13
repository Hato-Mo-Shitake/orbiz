/* eslint-disable no-restricted-imports -- bootstrapでは許可*/

import { App, TFile, TFolder } from "obsidian";
import { IssueError } from "../_shared/error";
import { extractBaseNameFromPath, joinLines } from "../_shared/utils";
import { IssueStore } from "../app/stores/issue-store";
import { NoteIndexMap, NoteListType, NoteNameRegistry, NoteRegistry } from "../app/stores/note-store.types";
import { AnyNote, AnyNoteDS, anyNoteSemanticOutlinksKeys, NoteId, NoteIdList, NoteKind, noteKindList, NoteNameList, NotePath, NoteTagList } from "../domain/note";
import { constructNoteByFm } from "../infra/internal/obsidian/utils/construct-note-by-fm";

export async function initializeNoteIndex(
    app: App,
    spaceName: string,
    issueStore: IssueStore,
): Promise<NoteIndexMap> {
    const noteFolderPath = NotePath.getNoteFolderPath(spaceName).value;
    let noteFolder = app.vault.getFolderByPath(noteFolderPath);
    if (!noteFolder) {
        noteFolder = await app.vault.createFolder(noteFolderPath);
    }

    const {
        draftRegistry,
        cachedNotes,
        nameRegistry,
        draftNoteNameListByKindMap,
        invalidIds
    } = prepare(app, noteFolder, issueStore);

    const registry = draftRegistry;
    const tagRegistry = new Map<string, NoteIdList>();
    const draftTagList = new Set<string>();
    const draftNoteListMap = {
        master: new Set<string>(),
        unresolved: new Set<string>(),
    }

    for (const note of cachedNotes) {
        try {
            if (invalidIds.includes(note.id.value)) {
                continue;
            }

            /**
             * inlinks index
             */
            const outlinksRecord = AnyNoteDS.extractNoteSemanticOutlinksRecord(note);
            for (const key of anyNoteSemanticOutlinksKeys) {
                const outlinks = outlinksRecord[key];
                if (!outlinks || outlinks.isEmpty()) continue;

                for (const outlinkId of outlinks) {
                    const outlinkSource = registry.get(outlinkId.value);
                    if (!outlinkSource) {
                        // NOTE: 効率を重視するなら、ArchivedNote導入時、ここにArchivedNote用のキャッシュ作成処理を書くのもあり。
                        // ただしその場合、検知できるのはNoteが参照してるものだけ。
                        // Noteに参照されず、ArchiveNoteのみがNoteを参照しているケースは別枠。
                        // ただ真っ当に運用する場合、上位Noteがアーカイブ化している（「notes/」に存在しない）にもかかわらず、
                        // 下位Noteがアーカイブ化されず、Noteのまま残っているというケースは想定しにくい。
                        // 要するに、処理がここに入ってくるのはあまり望ましくない。
                        // references絡みであれば、ありえないとも言い切れないが、、、。
                        // 厳密な管理を行うなら、ここで warnのIssueを発行してもいい。
                        // あるいは、ArchiveNoteを導入する時に、
                        // 「上位Noteをアーカイブ化する際はその下位Note全てもArchive化される」という仕様をつけてもいいかもしれない。
                        // そうなると、「MyNoteは必ずBoardNoteより上位の位置に置く（MyNoteのsemantic-outlinksにBoardNoteを置くことはできない ）」
                        // みたいな制限も欲しくなる。

                        // 現状、ArchiveNoteのようなものはないので、該当Noteがない場合はissue
                        issueStore.add({
                            title: "Not found note",
                            message: `Note found note in registry, id: ${outlinkId.value}`,
                            layer: "bootstrap",
                            location: "initialize-note-index.ts",
                        });
                        continue;
                    }
                    const nextIds = outlinkSource.inlinks[key];
                    outlinkSource.inlinks[key] = nextIds ? nextIds.add(note.id) : NoteIdList.fromNoteIdArray([note.id]);
                }
            }

            /**
             * unsemantic links
             */
            const resolvedLinks = app.metadataCache.resolvedLinks[note.path.value];
            if (resolvedLinks) {
                const outlinkPaths = Object.keys(resolvedLinks);
                const outlinkIds: string[] = [];
                for (const outlinkPath of outlinkPaths) {
                    // NOTE: 対象はorbiz内のnoteのみ？
                    // TODO: archiveノートを実装した場合は、archiveも含める必要あり？
                    if (!outlinkPath.startsWith(noteFolderPath)) continue;

                    const outlinkId = nameRegistry.get(extractBaseNameFromPath(outlinkPath));
                    if (!outlinkId) {
                        issueStore.add({
                            title: "Not found note",
                            message: `Note found note in name registry, path: ${outlinkPath}`,
                            layer: "bootstrap",
                            location: "initialize-note-index.ts",
                        });
                        continue;
                    }

                    const pathBySource = registry.get(outlinkId)?.path;
                    if (outlinkPath !== pathBySource) {
                        invalidIds.push(outlinkId);
                        issueStore.add({
                            title: "Not equals path by source",
                            message: `path(${outlinkPath}) ≠ source's path(${pathBySource || "undefined"}), id: ${outlinkId}`,
                            layer: "bootstrap",
                            location: "initialize-note-index.ts",
                        });
                        continue;
                    }

                    outlinkIds.push(outlinkId);
                }
                const semanticOutlinks = AnyNoteDS.extractNoteSemanticOutlinks(note);
                if (outlinkIds.length !== 0 && semanticOutlinks !== undefined) {
                    const outlinks = NoteIdList.fromStringArray(outlinkIds);
                    const unsemanticOutlinks = outlinks.remove(semanticOutlinks);
                    if (unsemanticOutlinks.isNotEmpty()) {
                        const source = registry.get(note.id.value);
                        if (source === undefined) {
                            invalidIds.push(note.id.value);
                            throw new IssueError({
                                title: "Not found note",
                                message: `Note found note in registry, id: ${note.id.value}`,
                                layer: "bootstrap",
                                location: "initialize-note-index.ts",
                            });
                        }
                        source.unsemanticOutlinks = unsemanticOutlinks;
                    }
                }
            }

            /**
             * note tag index
             */
            for (const tag of note.tags) {
                const ids = tagRegistry.get(tag.value);
                if (ids) {
                    const next = ids.add(note.id);
                    tagRegistry.set(tag.value, next);
                } else {
                    tagRegistry.set(tag.value, NoteIdList.from([note.id]));
                    draftTagList.add(tag.value);
                }
            }

            /**
             * note list
             */
            if (note.isMaster()) {
                draftNoteListMap["master"].add(note.id.value);
            }
            if (AnyNoteDS.hasResolvedAt(note) && note.isUnresolved()) {
                draftNoteListMap["unresolved"].add(note.id.value);
            }
        } catch (e) {
            invalidIds.push(note.id.value);
            issueStore.addAnyError(e);
        }
    }

    for (const id of invalidIds) {
        const source = registry.get(id);

        for (const [tag, ids] of tagRegistry) {
            const next = ids.remove(NoteId.from(id));
            if (next.isEmpty()) {
                tagRegistry.delete(tag);
                draftTagList.delete(tag);
            } else {
                tagRegistry.set(tag, next);
            }
        }

        if (source) {
            const baseName = extractBaseNameFromPath(source.path);
            nameRegistry.delete(baseName);
            for (const kind of noteKindList) {
                draftNoteNameListByKindMap[kind].delete(baseName);
            }

            registry.delete(id);
        }
    }

    const getIdList = (key: NoteListType) => {
        return NoteIdList.fromStringSet(draftNoteListMap[key]);
    }
    const getNameList = (kind: NoteKind) => {
        return NoteNameList.from(draftNoteNameListByKindMap[kind]);
    }

    return {
        registry,
        tagRegistry,
        tagList: NoteTagList.fromStringSet(draftTagList),
        nameRegistry,
        noteNameListMap: {
            // gallery: getNameList("gallery"),
            knowledge: getNameList("knowledge"),
            creatorium: getNameList("creatorium"),
            faq: getNameList("faq"),
            task: getNameList("task"),
            schedule: getNameList("schedule"),
            notice: getNameList("notice"),
            memo: getNameList("memo"),

        },
        noteListMap: {
            master: getIdList("master"),
            unresolved: getIdList("unresolved"),
        },
    }
}

function prepare(
    app: App,
    noteFolder: TFolder,
    issueStore: IssueStore,
): {
    draftRegistry: NoteRegistry,
    cachedNotes: AnyNote[],
    nameRegistry: NoteNameRegistry,
    draftNoteNameListByKindMap: Record<NoteKind, Set<string>>,
    invalidIds: string[],
} {
    const draftRegistry: NoteRegistry = new Map();
    const cachedNotes: AnyNote[] = [];

    const nameRegistry: NoteNameRegistry = new Map();
    const draftNoteNameListByKindMap = {
        knowledge: new Set<string>(),
        gallery: new Set<string>(),
        creatorium: new Set<string>(),
        faq: new Set<string>(),
        task: new Set<string>(),
        schedule: new Set<string>(),
        notice: new Set<string>(),
        memo: new Set<string>(),
    }
    const invalidIds: string[] = [];

    const cacheNote = (file: TFile) => {
        try {
            if (file.extension !== "md") return;

            const path = file.path;
            const notePath = NotePath.from(path);

            const cache = app.metadataCache.getFileCache(file);
            const fm = cache?.frontmatter;
            if (!fm) {
                throw new IssueError({
                    layer: "bootstrap",
                    location: "initialize-note-index.ts",
                    title: "Not found frontmatter cache",
                    message: `Not found frontmatter cache, path: ${path}`
                });
            }

            const note = constructNoteByFm(notePath, fm);
            cachedNotes.push(note);

            draftRegistry.set(note.id.value, {
                id: note.id.value,
                path: note.path.value,
                entryVersion: note.entryVersion,
                inlinks: {
                    belongsTo: undefined,
                    references: undefined,
                    creators: undefined,
                },
                unsemanticOutlinks: undefined,
            });

            /**
             * note name index
             */
            const idByDuplicatedName = nameRegistry.get(note.name.value);
            if (idByDuplicatedName) {
                invalidIds.push(note.id.value);
                throw new IssueError({
                    title: "InitializeNote Error",
                    location: "initialize-note-index.ts",
                    layer: "bootstrap",
                    message: joinLines([
                        "duplicated note name.",
                        `path1: ${note.path.value},`,
                        `path2: ${draftRegistry.get(idByDuplicatedName)?.path || "unknown"}.`
                    ])
                });
            }
            nameRegistry.set(note.name.value, note.id.value);
            draftNoteNameListByKindMap[note.kind].add(note.name.value);
        } catch (e) {
            if (e instanceof IssueError) {
                e.title = "Error: Initialize note-index"
                e.severity = "fatal";
                issueStore.add(e);
            } else {
                const msg = e instanceof Error ? e.message : "unknown";
                const stackTrace = e instanceof Error ? e.stack : undefined;
                issueStore.add({
                    title: "Initialize NoteIndex Error",
                    location: "initialize-note-index.ts",
                    layer: "bootstrap",
                    message: `Failed to setNoteIndex(), path: ${file.path}. cause: ${msg}`,
                    severity: "fatal",
                    stackTrace: stackTrace,
                });
            }
        }
    }
    const setFolderIndex = (folder: TFolder) => {
        for (const t of folder.children) {
            if (t instanceof TFile) {
                cacheNote(t);
            }
            if (t instanceof TFolder) {
                setFolderIndex(t);
            }
        }
    }
    setFolderIndex(noteFolder);

    return {
        draftRegistry,
        cachedNotes,
        nameRegistry,
        draftNoteNameListByKindMap,
        invalidIds
    };
}

/* eslint-enable -- 終了*/