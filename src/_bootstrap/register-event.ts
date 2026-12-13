/* eslint-disable no-restricted-imports -- bootstrap内では許可 */

import { MarkdownView, Plugin, TAbstractFile, TFile, Workspace } from "obsidian";
import { ORBIZ, PATH_SEPARATOR } from "../_shared/const";
import { Path } from "../_shared/path.vo";
import { joinLines } from "../_shared/utils";
import { UtilsFacades } from "../_shared/utils-facades";
import { OrbizResolver } from "../app/orbiz-resolver.types";
import { OrbizSpace } from "../app/orbiz-space.types";
import { IssueStore } from "../app/stores/issue-store";
import { OpenedFileStore } from "../app/stores/opened-file-store";
import { RenamedFileValidationStore } from "../app/stores/renamed-file-history-store";
import { IndexMap, StoreMap } from "../app/stores/store.types";
import { CommandMap, QueryMap } from "../app/workflows";
import { AnyNoteDS, NoteId, NoteIdList, NoteName, NotePath } from "../domain/note";
import { DRecordPath } from "../domain/note-sub/d-record";
import { ObsidianOrbizFileCache } from "../infra/internal/obsidian/orbiz-file-cache";
import { validateInteger } from "../infra/internal/obsidian/utils/validate-fm-value";
import { HandleUnload } from "../main";
import { renderAlertModal } from "../ui/modal/alert-modal";
import { renderNoteAdaptorModal } from "../ui/modal/note-adaptor-modal";
import { renderNoteIdWithLinkKeyInputModal } from "../ui/modal/note-id-with-link-key-input-modal";
import { onMarkdownViewActive } from "./use-cases";

const modifiedNoteIdsForAssignDRecord = new Set<string>();
export function registerEvent(
    storeMap: StoreMap,
    indexMap: IndexMap,
    commandMap: CommandMap,
    queryMap: QueryMap,
    plugin: Plugin,
    orbizResolver: OrbizResolver,
    orbizSpace: OrbizSpace,
    orbizFileCache: ObsidianOrbizFileCache,
): HandleUnload {
    const ws = plugin.app.workspace;
    const mc = plugin.app.metadataCache;
    const vault = plugin.app.vault;

    const issueStore = storeMap.issueStore;

    // plugin.registerEvent(
    // TODO: ここも、resolvedのタイミングで発火したいが、変化の対象が絞れないから現状が無難か？
    // mc.on("changed", (file) => {
    // const fm = mc.getFileCache(file)?.frontmatter;
    // if (!fm) return;
    // const notePath = NotePath.tryFrom(file.path);
    // if (!notePath) return;
    // const note = tryConstructNoteByFm(notePath, fm);
    // if (!note) return;
    // const outlinks = orbizResolver.getNoteOutlinks(NotePath.from(file.path));

    // const unsemanticOutlinks = outlinks?.remove(
    //     AnyNoteDS.extractNoteSemanticOutlinks(note) ?? NoteIdList.empty()
    // )

    // storeMap.noteStore.updateUnsemanticOutlinks(note.id, unsemanticOutlinks);
    // })
    // );

    plugin.registerEvent(
        mc.on("changed", (file, _, cache) => {
            try {
                if (file.path.startsWith(
                    storeMap.orbizSettingStore.getSpaceFolder().value
                )) {
                    const notePath = NotePath.tryFrom(file.path);
                    if (notePath) {
                        const cachedNote = orbizFileCache.findNote(notePath);
                        const fm = cache.frontmatter;
                        if (cachedNote && fm) {
                            const entryVersionByFm = validateInteger(fm, "entryVersion");
                            if (entryVersionByFm >= cachedNote.note.entryVersion) {
                                orbizFileCache.deleteNote(notePath);
                                // NOTE: path-change後のノートがキャッチできる保証がないので、一旦こういう形で。。。。
                                if (cachedNote.newPath) {
                                    orbizFileCache.deleteNote(cachedNote.newPath);
                                }
                                if (cachedNote.oldPath) {
                                    orbizFileCache.deleteNote(cachedNote.oldPath);
                                }
                            }
                        }

                        const note = cachedNote?.note ?? orbizResolver.getNote(notePath);
                        const outlinks = (() => {
                            // NOTE: linkにはpathではなく、[[linkName|displayName]]のlinkNameが入る。
                            //  resolvedLinks基準でunsemantic-linksを取得する際と混同しないように。
                            const outlinks = cache.links?.map(link => link.link);
                            if (!outlinks) return;

                            const ids: string[] = [];
                            for (const link of outlinks) {
                                // TODO: orbiz/notes 以外のファイルでnoteにあるものと同名のファイルの内部リンクが置かれることも考慮してややこしい処理になっている。そのうち整理したい。
                                if (!link.includes(PATH_SEPARATOR)) {
                                    const id = storeMap.noteStore.findIdByName(link);
                                    if (id) ids.push(id);
                                    continue;
                                }

                                let path: Path | undefined;
                                if (link.endsWith('.md')) {
                                    path = Path.tryFrom(link);;
                                } else {
                                    path = Path.tryFrom(`${link}.md`)
                                }

                                if (!path) {
                                    continue;
                                }

                                const notePath = NotePath.tryFrom(path);
                                if (notePath) {
                                    if (
                                        storeMap.orbizSettingStore.getSpaceName() === notePath?.spaceName
                                    ) {
                                        const id = storeMap.noteStore.findIdByName(path.baseName);
                                        if (id) ids.push(id);
                                    }
                                }

                                // NOTE: 2026/faq.md でフルパスのような同経路pathが別に存在する場合ご検知するから、以下のような処理は一旦無しとする。
                                //  unsemantic outlinksの検知の条件は、name単体かnotePathと判定できる時のみとする。

                                // const id = storeMap.noteStore.findIdByName(path.baseName);
                                // if (!id) continue;
                                // const targetNotePathString = storeMap.noteStore.getPath(id);
                                // const targetNotePath = Path.from(targetNotePathString);
                                // if (targetNotePath.hasSameTrailingPath(path)) {
                                //     if (id) ids.push(id);
                                // }
                            }

                            return NoteIdList.fromStringArray(ids);
                        })();

                        if (outlinks) {
                            const unsemanticOutlinks = outlinks?.remove(
                                AnyNoteDS.extractNoteSemanticOutlinks(note) ?? NoteIdList.empty()
                            )
                            storeMap.noteStore.updateUnsemanticOutlinks(note.id, unsemanticOutlinks);
                        }
                    }

                    const dRecordPath = DRecordPath.tryFrom(file.path);
                    if (dRecordPath) {
                        const dRecord = orbizFileCache.findDRecord(dRecordPath);
                        const fm = cache.frontmatter;
                        if (dRecord && fm) {
                            const entryVersionByFm = validateInteger(fm, "entryVersion");
                            if (entryVersionByFm >= dRecord.entryVersion) {
                                orbizFileCache.deleteDRecord(dRecordPath);
                            }
                        }
                        return;
                    }
                }
            } catch (e) {
                console.warn(e)
                issueStore.addAnyError(e);
            }
        })
    );

    const orbizInboxFolderPath = Path.toJoinString([
        ORBIZ,
        "inbox"
    ]);
    ws.onLayoutReady(() => {
        plugin.registerEvent(
            // TODO: ここ、mc.resolveに変更できるか？
            vault.on("create", async (file) => {
                await handleNewFileCreatedInbox({
                    file,
                    orbizInboxFolderPath,
                    commandMap,
                    queryMap,
                    orbizResolver,
                    orbizSpace,
                    indexMap,
                    storeMap
                });
            })
        )
    });

    plugin.registerEvent(
        vault.on("rename", async (file, oldPath) => {
            try {
                await validateFileNameChanged(
                    file,
                    oldPath,
                    storeMap.issueStore,
                    storeMap.renamedFileValidationStore,
                    orbizSpace
                );
            } catch (e) {
                issueStore.addAnyError(e);
            }
        })
    );
    plugin.registerEvent(
        vault.on("modify", (file) => {
            try {
                const path = file.path;
                const id = storeMap.noteStore.findIdByPath(path);
                if (id) {
                    const noteId = NoteId.from(id);
                    storeMap.modifiedNoteHistoryStore.set(noteId);
                    modifiedNoteIdsForAssignDRecord.add(noteId.value);
                }
            } catch (e) {
                issueStore.addAnyError(e);
            }
        })
    );

    plugin.registerEvent(
        ws.on("layout-change", () => {
            syncOpenedPaths(storeMap.openedFileStore, ws);
        })
    );

    plugin.registerEvent(
        ws.on("active-leaf-change", (leaf) => {
            try {
                syncOpenedPaths(storeMap.openedFileStore, ws);

                const view = leaf?.view;
                if (view instanceof MarkdownView) {
                    onMarkdownViewActive(
                        view,
                        orbizResolver,
                        storeMap.activeOrbizFileHistoryStore,
                        storeMap.orbizSettingStore,
                    )
                    // const path = leaf.view.file?.path;
                    // const containerEl = leaf.view.containerEl;
                    // if (path?.startsWith(ORBIZ)) {
                    //     const id = orbizResolver.findId(Path.from(path));
                    //     if (id) {
                    //         storeMap.activeOrbizFileHistoryStore.set(id);
                    //     }
                    //     // storeMap.latestActiveOrbizFileStore.setActivePath(path);

                    //     const fileName = extractBaseNameFromPath(path);
                    //     const dRecord = DRecordId.tryFrom(fileName);
                    //     const displayName = dRecord ? dRecord.toString("yyyy/MM/dd(JaE)") : fileName;

                    //     containerEl.addClass("orbiz-view");
                    //     const inlineTitleEl = containerEl.querySelector(".inline-title");
                    //     const orbizInlineTitleEl = containerEl.querySelector(".orbiz-inline-title");
                    //     if (inlineTitleEl && !orbizInlineTitleEl) {
                    //         const newEl = containerEl.createEl("input", {
                    //             cls: "orbiz-inline-title",
                    //             value: displayName,
                    //         });
                    //         newEl.setAttr("readonly", true);

                    //         inlineTitleEl.after(newEl);
                    //     } else if (orbizInlineTitleEl instanceof HTMLInputElement) {
                    //         orbizInlineTitleEl.value = displayName;
                    //         orbizInlineTitleEl.removeClass("d-none");
                    //     }
                    // } else {
                    //     containerEl.removeClass("orbiz-view");
                    //     const orbizInlineTitleEl = containerEl.querySelector(".orbiz-inline-title");
                    //     if (orbizInlineTitleEl) {
                    //         orbizInlineTitleEl.addClass("d-none");
                    //     }
                    // }
                }
            } catch (e) {
                issueStore.addAnyError(e);
            }
        })
    );

    const handleInterval = async () => {
        try {
            const today = UtilsFacades.clock.nowPlainDate();

            // 日付変更判定
            storeMap.todayStore.update(today);

            // HACK: ３分ごとにログにこの処理が書き込まれるのはちょっと良くないか？
            const modifiedNoteIds = NoteIdList.fromStringSet(modifiedNoteIdsForAssignDRecord);

            await commandMap.saveDRecord.execAddNoteIds({
                d: today,
                addNoteIds: {
                    "modifiedAt": modifiedNoteIds
                },
            });
            modifiedNoteIdsForAssignDRecord.clear();
        } catch (e) {
            issueStore.addAnyError(e);
        }
    }
    // 3分ごと
    plugin.registerInterval(window.setInterval(() => {
        void handleInterval();
    }, 3 * 60 * 1000));


    storeMap.openedFileStore.subscribe(() => {
        storeMap.openedFileStore.getPaths()
        // storeMap.openedNoteStore.syncOpenedPaths(paths);
        // storeMap.openedDRecordStore.syncOpenedPaths(paths)
    });


    return async () => {
        const today = UtilsFacades.clock.nowPlainDate();

        // modified note d-recordに追加
        const modifiedNoteIds = NoteIdList.fromStringSet(modifiedNoteIdsForAssignDRecord);
        await commandMap.saveDRecord.execAddNoteIds({
            d: today,
            addNoteIds: {
                "modifiedAt": modifiedNoteIds
            },
        });
        modifiedNoteIdsForAssignDRecord.clear();
    }
}

/**
 * Observer
 */
function syncOpenedPaths(
    openedFileStore: OpenedFileStore,
    ws: Workspace,
) {
    const openedPaths: string[] = [];

    ws.iterateAllLeaves(leaf => {
        // 一旦MarkdownView限定
        if (leaf.view instanceof MarkdownView && leaf.view.file) {
            openedPaths.push(leaf.view.file.path);
            return;
        }
    });

    openedFileStore.setPaths(openedPaths);
}
async function handleNewFileCreatedInbox({
    file, orbizInboxFolderPath, storeMap, indexMap, commandMap, queryMap, orbizSpace, orbizResolver
}: {
    file: TAbstractFile,
    orbizInboxFolderPath: string,
    storeMap: StoreMap,
    indexMap: IndexMap,
    commandMap: CommandMap,
    queryMap: QueryMap,
    orbizSpace: OrbizSpace,
    orbizResolver: OrbizResolver,
}) {
    if (file instanceof TFile && file.path.startsWith(orbizInboxFolderPath) && file.extension === "md") {
        // const latestActiveNotePath = storeMap.latestActiveOrbizFileStore.getPath("note");
        // const latestActiveNoteId = latestActiveNotePath?.value
        //     ? storeMap.noteStore.findIdByPath(latestActiveNotePath.value)
        //     : undefined;
        const latestActiveNoteId = storeMap.activeOrbizFileHistoryStore.getLatest("note");


        const rootNoteIdWithLinkKey = await orbizSpace.modal.openAndGetResult(renderNoteIdWithLinkKeyInputModal, {
            title: `Select note, which outlink to file:
            ${file.path}`,
            defaultNoteId: latestActiveNoteId,
            queryMap,
            indexMap,
            orbizResolver
        });

        const newNote = await orbizSpace.modal.openAndGetResult(renderNoteAdaptorModal, {
            defaultParams: {
                name: NoteName.tryFrom(file.basename) || undefined,
            },
            basedFilePath: Path.from(file.path),
            orbizSpace,
            orbizResolver,
            commandMap,
            queryMap,
            indexMap,
            activeOrbizFileHistoryStore: storeMap.activeOrbizFileHistoryStore,
            // latestActiveOrbizFileStore: storeMap.latestActiveOrbizFileStore
        });

        if (rootNoteIdWithLinkKey && newNote) {
            // const rootNote = await queryMap.readNote(rootNoteIdWithLinkKey.id)
            await commandMap.updateNote.execAddSemanticOutlinks({
                noteId: rootNoteIdWithLinkKey.id,
                addSemanticOutlinks: { [rootNoteIdWithLinkKey.linkKey]: newNote.id }
            });

            storeMap.activeOrbizFileHistoryStore.set(newNote.id);
            await orbizSpace.openFile(newNote.path.value);
        }
    }
}

async function validateFileNameChanged(
    file: TAbstractFile,
    oldPath: string,
    issueStore: IssueStore,
    renamedFileValidationStore: RenamedFileValidationStore,
    orbizSpace: OrbizSpace,
) {
    try {
        if (!file.path.startsWith(ORBIZ) && !oldPath.startsWith(ORBIZ)) return;
        const renamedInfo = {
            oldPath: oldPath,
            newPath: file.path,
        }
        if (renamedFileValidationStore.hasValidRenamed(renamedInfo)) {
            renamedFileValidationStore.deleteValidRenamed(renamedInfo)
            return;
        }

        const invalidRenamedResolvedInfo = {
            oldPath: file.path,
            newPath: oldPath
        }
        const invalidRenamedResolved = renamedFileValidationStore.getInvalidRenamed(invalidRenamedResolvedInfo)
        if (invalidRenamedResolved) {
            renamedFileValidationStore.deleteInvalidRenamed(invalidRenamedResolvedInfo);
            orbizSpace.modal.open(renderAlertModal, {
                message: `不正なパス変更が修正されました。invalid path resolved: ${oldPath} -> ${file.path}`
            });
        } else {
            renamedFileValidationStore.addInvalidRenamed(renamedInfo);
            orbizSpace.modal.open(renderAlertModal, {
                // TODO: 表示メッセージ改行用のヘルパーが欲しい。
                message: joinLines([
                    "不正なパス変更が行われました。Orbiz Pluginの一部機能が制限される可能性があります。ファイルの位置を元に戻してください。",
                    `invalid path changed: ${oldPath} -> ${file.path}`
                ])
            });
        }
    } catch (e) {
        issueStore.addAnyError(e);
        orbizSpace.modal.open(renderAlertModal, {
            message: `file-pathの直接変更に伴う調整処理に失敗しました。`
        })
    }
}


// // 直接fileの名前が変更された時、orbizのシステムに影響が出ないようにする。
// async function adjustRenamedFile(
//     file: TAbstractFile,
//     oldPath: string,
//     noteIo: NoteIo,
//     noteIndex: NoteIndexStore,
//     renamedFileValidationStore: RenamedFileValidationStore,
//     issueStore: IssueStore,
//     orbizSpace: OrbizSpace,
// ) {
//     // 禁止のケース:
//     // orbiz/以下のファイル・フォルダのpathを勝手に変更する行為。
//     // ただし、notes/ 以下のnote-fileのnameだけ変更するのはOK
//     try {
//         if (!file.path.startsWith(ORBIZ) && !oldPath.startsWith(ORBIZ)) return;

//         const renamedInfo = {
//             oldPath: oldPath,
//             newPath: file.path,
//         }

//         if (renamedFileValidationStore.hasValidRenamed(renamedInfo)) {
//             renamedFileValidationStore.deleteValidRenamed(renamedInfo)
//             return;
//         }

//         const now = UtilsFacades.clock.nowDateTime();
//         const newNotePath = NotePath.tryFrom(file.path);
//         const oldNotePath = NotePath.tryFrom(oldPath);
//         if (newNotePath && oldNotePath && newNotePath.equalsFolder(oldNotePath)) {
//             const commitStack: (Commit | AsyncCommit)[] = [];

//             const note = await noteIo.get(newNotePath);
//             if (!note) {
//                 throw new IssueError({
//                     severity: "fatal",
//                     title: "Not found note",
//                     location: "adjustRenamedFile",
//                     layer: "bootstrap",
//                     message: `Not found note, path: ${newNotePath.value}`
//                 });
//             }

//             const newNoteName = note.name;
//             const duplicatedNameNoteId = noteIndexStore.findIdByName(newNoteName);

//             if (duplicatedNameNoteId) {
//                 const unDupName = await orbizSpace.modal.openAndGetResult(renderNoteNameInputModal, {
//                     title: "ノート名の重複が発生しました。新しいノート名を入力してください。",
//                     prohibitedName: newNoteName.value,
//                 })
//                 if (!unDupName) {
//                     const newNote = note
//                         .entryVersionUp(now)
//                         .withName(NoteName.from(
//                             newNoteName.value + "_" + UtilsFacades.clock.nowTimestamp().toString()
//                         ))
//                     const saved = await noteIo.save(
//                         newNote
//                     );

//                     const upsertIndex = noteIndexStore.createCommitUpsertNote(newNote, saved.oldNote);

//                     commitStack.push(saved.commit);
//                     commitStack.push(upsertIndex);

//                     commitStack.push(() => {
//                         renamedFileValidationStore.addValidRenamed({
//                             oldPath: note.path.value,
//                             newPath: newNote.path.value
//                         })
//                     });
//                 }
//             } else {
//                 // オーバーヘッドがやばそうならリファクタ考慮
//                 const newNote = note.entryVersionUp(now);
//                 const saved = await noteIo.save(newNote);
//                 const upsertIndex = noteIndexStore.createCommitUpsertNote(newNote, saved.oldNote);

//                 commitStack.push(saved.commit);
//                 commitStack.push(upsertIndex);
//             }

//             commitStack.push(() => {
//                 renamedFileValidationStore.deleteValidRenamed(renamedInfo)
//             })

//             for (const c of commitStack) {
//                 await c();
//             }

//             return;
//         }

//         // 逆
//         const invalidRenamedResolvedInfo = {
//             oldPath: file.path,
//             newPath: oldPath
//         }
//         const invalidRenamedResolved = renamedFileValidationStore.getInvalidRenamed(invalidRenamedResolvedInfo)
//         if (invalidRenamedResolved) {
//             renamedFileValidationStore.deleteInvalidRenamed(invalidRenamedResolvedInfo);
//             orbizSpace.modal.open(renderAlertModal, {
//                 message: `不正なパス変更が修正されました。invalid path resolved: ${oldPath} -> ${file.path}`
//             });
//         } else {
//             renamedFileValidationStore.addInvalidRenamed(renamedInfo);
//             orbizSpace.modal.open(renderAlertModal, {
//                 // TODO: 表示メッセージ改行用のヘルパーが欲しい。
//                 message: `不正なパス変更が行われました。Orbiz Pluginの一部機能が制限される可能性があります。
//                 ファイルの位置を元に戻してください。invalid path changed: ${oldPath} -> ${file.path}`
//             });
//         }
//     } catch (e) {
//         issueStore.addAnyError(e);
//         orbizSpace.modal.open(renderAlertModal, {
//             message: `file-pathの直接変更に伴う調整処理に失敗しました。`
//         })
//     }
// }

/* eslint-enable no-restricted-imports -- 終了*/