import { IssueError } from "../../_shared/error";
import { Commit, Unsubscribe } from "../../_shared/types";
import { extractBaseNameFromPath, joinLines } from "../../_shared/utils";
import { AnyNote, AnyNoteDS, AnyNoteSemanticOutlinksKey, anyNoteSemanticOutlinksKeys, NoteId, NoteIdList, NoteKind, NoteNameList, NoteTagList } from "../../domain/note";
import { HandleInlinksChanged, HandleNoteListChanged, HandleNoteNameChanged, HandleNotePathChanged, HandleNoteTagChanged, HandleUnsemanticOutlinksChanged, NoteEntryVersionIndex, NoteIdIndex, NoteIndexMap, NoteInlinksIndex, NoteLinksRecord, NoteListIndex, NoteListMap, NoteListType, NoteNameIndex, NoteNameListMap, NoteNameRegistry, NotePathIndex, NoteRegistry, NoteSource, NoteTagIndex, NoteTagRegistry, NoteUnsemanticOutlinksIndex } from "./note-store.types";


type ListenersMap = {
    "name-changed": Set<HandleNoteNameChanged>,
    // "name-list-added": Set<HandleNoteNameListChanged>,
    // "name-list-removed": Set<HandleNoteNameListChanged>,
    "path-changed": Set<HandleNotePathChanged>,
    "tag-added": Set<HandleNoteTagChanged>,
    "tag-removed": Set<HandleNoteTagChanged>,
    "note-list-added": Set<HandleNoteListChanged>,
    "note-list-removed": Set<HandleNoteListChanged>,
    "inlinks-changed": Set<HandleInlinksChanged>,
    "unsemantic-outlinks-changed": Set<HandleUnsemanticOutlinksChanged>,
}

export class NoteStore implements
    NoteIdIndex,
    NoteEntryVersionIndex,
    NoteNameIndex,
    NotePathIndex,
    NoteTagIndex,
    NoteListIndex,
    NoteInlinksIndex,
    NoteUnsemanticOutlinksIndex {

    private readonly _listeners: ListenersMap = {
        "name-changed": new Set<HandleNoteNameChanged>(),
        // "name-list-added": new Set<HandleNoteNameListChanged>(),
        // "name-list-removed": new Set<HandleNoteNameListChanged>(),
        "path-changed": new Set<HandleNotePathChanged>(),
        "tag-added": new Set<HandleNoteTagChanged>(),
        "tag-removed": new Set<HandleNoteTagChanged>(),
        "note-list-added": new Set<HandleNoteListChanged>(),
        "note-list-removed": new Set<HandleNoteListChanged>(),
        "inlinks-changed": new Set<HandleInlinksChanged>(),
        "unsemantic-outlinks-changed": new Set<HandleUnsemanticOutlinksChanged>(),
    }

    private readonly _registry: NoteRegistry;
    private readonly _nameRegistry: NoteNameRegistry;
    private readonly _tagRegistry: NoteTagRegistry;
    private _tagList: NoteTagList;
    private readonly _noteListMap: NoteListMap;
    private readonly _noteNameListMap: NoteNameListMap;

    constructor(
        initialized: NoteIndexMap,
    ) {
        this._registry = initialized.registry;
        this._nameRegistry = initialized.nameRegistry;
        this._tagRegistry = initialized.tagRegistry;
        this._tagList = initialized.tagList;
        this._noteListMap = initialized.noteListMap;
        this._noteNameListMap = initialized.noteNameListMap;
    }

    /**
     * id
     */
    findIdByName(name: string): string | undefined {
        return this._nameRegistry.get(name);
    }
    getIdByName(name: string): string {
        const id = this._nameRegistry.get(name);
        if (!id) {
            throw new IssueError({
                title: "NoteStore Error",
                layer: "app",
                location: "NoteStore.getIdByName()",
                message: `Not found note id in store, name: ${name}`
            });
        }
        return id;
    }

    findIdByPath(path: string): string | undefined {
        try {
            return this.getIdByPath(path);
        } catch {
            return undefined;
        }
    }
    getIdByPath(path: string): string {
        const name = extractBaseNameFromPath(path);
        const id = this.getIdByName(name);

        const source = this._getSource(id);

        if (path !== source.path) {
            throw new IssueError({
                title: "Invalid note path index",
                severity: "fatal",
                layer: "app",
                location: "NoteStore.getIdByPath()",
                message: `not equals path, arg's "${path}" ≠ source's "${source.path}"`
            });
        }

        return id
    }


    /**
     * entry-version
     */
    findEntryVersion(id: string): number | undefined {
        return this._registry.get(id)?.entryVersion;
    }
    getEntryVersion(id: string): number {
        return this._getSource(id).entryVersion;
    }


    /**
     * name
     */
    findName(id: string): string | undefined {
        const path = this._registry.get(id)?.path;
        if (!path) return undefined;
        return extractBaseNameFromPath(path);
    }
    getName(id: string): string {
        const path = this._getSource(id).path;
        return extractBaseNameFromPath(path);
    }
    getNameList(kind: NoteKind): NoteNameList {
        return this._noteNameListMap[kind];
    }
    onNameChanged(listener: HandleNoteNameChanged): Unsubscribe {
        const listeners = this._listeners["name-changed"];
        listeners.add(listener);
        return () => listeners.delete(listener);
    }
    // onNameListAdded(listener: HandleNoteNameListChanged): Unsubscribe {
    //     this._listeners["name-list-added"].add(listener);
    //     return () => this._listeners["name-list-added"].delete(listener);
    // }
    // onNameListRemoved(listener: HandleNoteNameListChanged): Unsubscribe {
    //     this._listeners["name-list-removed"].add(listener);
    //     return () => this._listeners["name-list-removed"].delete(listener);
    // }

    /**
     * path
     */
    findPath(id: string): string | undefined {
        return this._registry.get(id)?.path;
    }
    getPath(id: string): string {
        return this._getSource(id).path;
    }
    onPathChanged(listener: HandleNotePathChanged): Unsubscribe {
        this._listeners["path-changed"].add(listener);
        return () => this._listeners["path-changed"].delete(listener);
    }

    /**
     * tag
     */
    getIdsByTag(tag: string): NoteIdList {
        const ids = this._tagRegistry.get(tag);
        if (!ids) {
            throw new IssueError({
                title: "Not found note tag in index",
                layer: "app",
                location: "NoteStore.getIdsByTag()",
                message: `Not found note tag in index, tag: ${tag}`
            });
        }
        return ids;
    }
    getTagList(): NoteTagList {
        return this._tagList;
    }
    onTagAdded(listener: HandleNoteTagChanged): Unsubscribe {
        this._listeners["tag-added"].add(listener);
        return () => this._listeners["tag-added"].delete(listener);
    }
    onTagRemoved(listener: HandleNoteTagChanged): Unsubscribe {
        this._listeners["tag-removed"].add(listener);
        return () => this._listeners["tag-removed"].delete(listener);
    }


    /**
     * note list
     */
    getNoteList(type: NoteListType): NoteIdList {
        return this._noteListMap[type];
    }
    onNoteListAdded(listener: HandleNoteListChanged): Unsubscribe {
        this._listeners["note-list-added"].add(listener);
        return () => this._listeners["note-list-added"].delete(listener);
    }
    onNoteListRemoved(listener: HandleNoteListChanged): Unsubscribe {
        this._listeners["note-list-removed"].add(listener);
        return () => this._listeners["note-list-removed"].delete(listener);
    }


    /**
     * inlinks
     */
    findInlinks(id: string): NoteLinksRecord | undefined {
        return this._registry.get(id)?.inlinks;
    }
    getInlinks(id: string): NoteLinksRecord {
        return this._getSource(id).inlinks
    }
    onInlinksChanged(listener: HandleInlinksChanged): Unsubscribe {
        this._listeners["inlinks-changed"].add(listener);
        return () => this._listeners["inlinks-changed"].delete(listener);
    }


    /**
     * unsemantic outlinks
     */
    getUnsemanticOutlinks(id: string): NoteIdList | undefined {
        return this._registry.get(id)?.unsemanticOutlinks
    }
    onUnsemanticOutlinksChanged(listener: HandleUnsemanticOutlinksChanged): Unsubscribe {
        this._listeners["unsemantic-outlinks-changed"].add(listener);
        return () => this._listeners["unsemantic-outlinks-changed"].delete(listener);
    }



    /**
     * Store更新
     */
    createCommitToCreateNote(note: AnyNote, unsemanticOutlinks: NoteIdList | undefined): Commit {
        const commitStack: Commit[] = [];

        if (note.entryVersion !== 1) {
            throw new IssueError({
                title: "Invalid note entry version.",
                layer: "app",
                location: "NoteStore.createCommitToCreateNote()",
                message: `new note entry version is not 1, version: ${note.entryVersion}.`
            });
        }

        const exists = this._registry.get(note.id.value);
        if (exists) {
            throw new IssueError({
                title: "Already note source",
                layer: "app",
                location: "NoteStore.createCommitToCreateNote",
                message: `Cannot new note index, so already exists, id: ${note.id.value}`
            });
        }

        commitStack.push(() => {
            const emptyNoteIds = NoteIdList.empty();
            this._registry.set(note.id.value, {
                id: note.id.value,
                path: note.path.value,
                entryVersion: note.entryVersion,
                inlinks: {
                    belongsTo: emptyNoteIds,
                    references: emptyNoteIds,
                    creators: emptyNoteIds,
                },
                unsemanticOutlinks
            });
            this._listeners["path-changed"].forEach(l => l(note.id, { newPath: note.path }));
            this._listeners["unsemantic-outlinks-changed"].forEach(l => l(note.id, { newLinks: unsemanticOutlinks }));
        });

        commitStack.push(
            this._changeNoteNameIndex(note.id, { newNote: note })
        );
        commitStack.push(
            this._changeNoteTagIndex(note.id, { newNote: note })
        );
        commitStack.push(
            this._changeInlinks(note.id, { newNote: note })
        );
        commitStack.push(
            this._changeNoteListMap(note.id, { newNote: note })
        );

        return () => {
            commitStack.forEach(c => c());
        }
    }

    updateUnsemanticOutlinks(noteId: NoteId, newUnsemanticOutlinks: NoteIdList | undefined) {
        const source = this._getSource(noteId.value);
        const oldUnsemanticOutlinks = source.unsemanticOutlinks;

        if (
            newUnsemanticOutlinks !== oldUnsemanticOutlinks
            || (newUnsemanticOutlinks && oldUnsemanticOutlinks
                && !oldUnsemanticOutlinks.equals(newUnsemanticOutlinks)
            )
        ) {
            const newSource = {
                ...source,
                unsemanticOutlinks: newUnsemanticOutlinks,
            }
            this._registry.set(noteId.value, newSource);
            this._listeners["unsemantic-outlinks-changed"].forEach(l => l(noteId, { newLinks: newUnsemanticOutlinks, oldLinks: oldUnsemanticOutlinks }));
        }
    }

    createCommitToUpdateNote(newNote: AnyNote, oldNote: AnyNote, currentOutlinks: NoteIdList | undefined): Commit {
        const commitStack: Commit[] = [];

        this._validateNewNoteEqualsToOldNote(newNote, oldNote);
        this._validateNoteEntryVersionToUpdate(newNote, oldNote);
        const oldSource = this._getValidNoteSource(oldNote);
        commitStack.push(() => {
            let newSource = {
                ...oldSource,
                entryVersion: newNote.entryVersion,
            };
            let hasDiffPath = false;
            let hasDiffUnsemanticOutlinks = false;

            if (!newNote.path.equals(oldNote.path)) {
                newSource = {
                    ...newSource,
                    path: newNote.path.value,
                }
                hasDiffPath = true;
            }

            const oldUnsemanticOutlinks = oldSource.unsemanticOutlinks;
            const newSemanticOutlinks = AnyNoteDS.extractNoteSemanticOutlinks(newNote);
            // const newUnsemanticOutlinks = newSemanticOutlinks
            //     ? oldUnsemanticOutlinks?.remove(newSemanticOutlinks)
            //     : undefined;
            const newUnsemanticOutlinks = currentOutlinks?.remove(newSemanticOutlinks ?? NoteIdList.empty());
            if (
                newUnsemanticOutlinks !== oldUnsemanticOutlinks
                || (newUnsemanticOutlinks && oldUnsemanticOutlinks
                    && !oldUnsemanticOutlinks.equals(newUnsemanticOutlinks)
                )
            ) {
                newSource = {
                    ...newSource,
                    unsemanticOutlinks: newUnsemanticOutlinks,
                }
                hasDiffUnsemanticOutlinks = true;
            }
            // if (
            //     // newUnsemanticOutlinks !== oldUnsemanticOutlinks
            //     // || (newUnsemanticOutlinks && oldUnsemanticOutlinks
            //     //     && !oldUnsemanticOutlinks.equals(newUnsemanticOutlinks)
            //     // )
            // ) {
            //     newSource = {
            //         ...newSource,
            //         unsemanticOutlinks: newUnsemanticOutlinks,
            //     }
            //     hasDiffUnsemanticOutlinks = true;
            // }

            this._registry.set(newNote.id.value, newSource);

            if (hasDiffPath) {
                this._listeners["path-changed"].forEach(l => l(newNote.id, { newPath: newNote.path, oldPath: oldNote.path }));
            }
            if (hasDiffUnsemanticOutlinks) {
                this._listeners["unsemantic-outlinks-changed"].forEach(l => l(newNote.id, { newLinks: newUnsemanticOutlinks, oldLinks: oldSource.unsemanticOutlinks }));
            }
        });

        commitStack.push(
            this._changeNoteNameIndex(newNote.id, { newNote, oldNote })
        );
        commitStack.push(
            this._changeNoteTagIndex(newNote.id, { newNote, oldNote })
        );
        commitStack.push(
            this._changeInlinks(newNote.id, { newNote, oldNote })
        );
        commitStack.push(
            this._changeNoteListMap(newNote.id, { newNote, oldNote })
        );

        return () => {
            commitStack.forEach(c => c());
        }
    }
    // createCommitToUpdateCoreData(newNote: AnyNote, oldNote: AnyNote): Commit {
    //     const commitStack: Commit[] = [];

    //     this._validateNewNoteEqualsToOldNote(newNote, oldNote);
    //     this._validateNoteEntryVersionToUpdate(newNote, oldNote);
    //     const oldSource = this._getValidNoteSource(oldNote);

    //     commitStack.push(() => {
    //         if (!newNote.path.equals(oldNote.path)) {
    //             this._registry.set(newNote.id.value, {
    //                 ...oldSource,
    //                 path: newNote.path.value,
    //                 entryVersion: newNote.entryVersion,
    //             });
    //             this._listeners["path-changed"].forEach(l => l(newNote.id, { newPath: newNote.path, oldPath: oldNote.path }));
    //         }
    //     });

    //     commitStack.push(
    //         this._changeNoteNameIndex(newNote.id, { newNote, oldNote })
    //     );

    //     return () => {
    //         commitStack.forEach(c => c());
    //     }
    // }
    createCommitTrashNote(note: AnyNote): Commit {
        const commitStack: Commit[] = [];
        const oldSource = this._getValidNoteSource(note);

        commitStack.push(() => {
            this._registry.delete(note.id.value);
            this._listeners["path-changed"].forEach(l => l(note.id, { oldPath: note.path }));
            this._listeners["unsemantic-outlinks-changed"].forEach(l => l(note.id, { oldLinks: oldSource.unsemanticOutlinks }));
        });

        commitStack.push(
            this._changeNoteNameIndex(note.id, { oldNote: note })
        );
        commitStack.push(
            this._changeNoteTagIndex(note.id, { oldNote: note })
        );
        commitStack.push(
            this._changeInlinks(note.id, { oldNote: note })
        );
        commitStack.push(
            this._changeNoteListMap(note.id, { oldNote: note })
        );

        return () => {
            commitStack.forEach(c => c());
        }
    }

    /**
     * private
     */

    private _changeNoteNameIndex(noteId: NoteId, { newNote, oldNote }: {
        newNote?: AnyNote,
        oldNote?: AnyNote,
    }): Commit {
        if (!newNote && !oldNote) {
            throw new Error("Unexpected Error NoteStore: Both newNote and oldNote are undefined.");
        }

        const newName = newNote?.name;
        const oldName = oldNote?.name;

        if (newName !== undefined) {
            this._validateNoteName(noteId.value, newName.value);
        }

        if (oldName !== undefined) {
            this._validateNoteName(noteId.value, oldName.value);
        }

        const isUnchanged =
            newNote !== undefined &&
            oldNote !== undefined &&
            newName?.equals(oldName) &&
            newNote.kind === oldNote.kind;

        if (isUnchanged) {
            return () => { };
        }

        return () => {
            if (oldNote && oldName !== undefined) {
                this._nameRegistry.delete(oldName.value);
            }
            if (newName !== undefined) {
                this._nameRegistry.set(newName.value, noteId.value);
            }

            if (oldNote && oldName !== undefined) {
                let nextKindNames = this.getNameList(oldNote.kind);
                nextKindNames = nextKindNames.remove(oldName);

                if (newName && newNote.kind === oldNote.kind) {
                    nextKindNames = nextKindNames.add(newName);
                }

                this._noteNameListMap[oldNote.kind] = nextKindNames;
            }

            if (newNote && newName !== undefined
                && (oldNote === undefined || newNote.kind !== oldNote.kind)
            ) {
                let nextKindNames = this.getNameList(newNote.kind);
                nextKindNames = nextKindNames.add(newName);
                this._noteNameListMap[newNote.kind] = nextKindNames;
            }

            this._listeners["name-changed"].forEach(l => l(noteId, { newName, oldName }))
        };
    }

    private _changeInlinks(noteId: NoteId, { newNote, oldNote }: {
        newNote?: AnyNote,
        oldNote?: AnyNote
    }): Commit {
        if (!newNote && !oldNote) {
            throw new Error("Unexpected Error NoteStore: Both newNote and oldNote are undefined.");
        }

        const newOutlinksMap = newNote
            ? AnyNoteDS.extractNoteSemanticOutlinksRecord(newNote)
            : null;

        const oldOutlinksMap = oldNote
            ? AnyNoteDS.extractNoteSemanticOutlinksRecord(oldNote)
            : null;

        const commitStack: Commit[] = [];

        const scheduleSourceUpdate = (
            outlinkId: NoteId,
            key: AnyNoteSemanticOutlinksKey,
            operation: "add" | "remove",
        ): void => {
            // NOTE: ArchiveNoteなどを追加して、noteIndex外のIdがここに来るようになった場合は、findSource()して分岐処理
            const source = this._getSource(outlinkId.value);

            if (operation === "remove") {
                this._validateOutlinkSource(
                    source,
                    noteId,
                    key,
                );
            }

            commitStack.push(() => {
                // 直前の commit で同じ Source が更新されている可能性があるため、
                // 実行時点の最新 Source からコピーする。
                const currentSource = this._getSource(outlinkId.value);
                const oldInlinks = currentSource.inlinks[key];

                let nextIds = oldInlinks;
                if (operation === "add") {
                    nextIds = nextIds ? nextIds.add(noteId) : NoteIdList.fromNoteIdArray([noteId]);
                } else {
                    // NOTE: 真の厳密性を考えるなら、ここでも_validateOutlinkSource()を行うべき？
                    nextIds = nextIds!.remove(noteId);
                    if (nextIds.isEmpty()) {
                        nextIds = undefined;
                    }
                }

                this._registry.set(outlinkId.value, {
                    ...currentSource,
                    inlinks: {
                        ...currentSource.inlinks,
                        [key]: nextIds,
                    },
                });
                this._listeners["inlinks-changed"].forEach(l => l(outlinkId, key, nextIds, oldInlinks));
            });
        };

        for (const key of anyNoteSemanticOutlinksKeys) {
            const oldOutlinks =
                oldOutlinksMap?.[key] ?? NoteIdList.empty();
            const newOutlinks =
                newOutlinksMap?.[key] ?? NoteIdList.empty();

            const removeIds = oldOutlinks.remove(newOutlinks);
            const addIds = newOutlinks.remove(oldOutlinks);

            for (const outlinkId of removeIds) {
                scheduleSourceUpdate(outlinkId, key, "remove");
            }

            for (const outlinkId of addIds) {
                scheduleSourceUpdate(outlinkId, key, "add");
            }
        }

        return () => {
            commitStack.forEach(c => c());
        };
    }

    private _changeNoteTagIndex(noteId: NoteId, { newNote, oldNote }: {
        newNote?: AnyNote,
        oldNote?: AnyNote,
    }): Commit {
        if (!newNote && !oldNote) {
            throw new Error("Unexpected Error NoteStore: Both newNote and oldNote are undefined.");
        }

        const newTags = newNote?.tags ?? NoteTagList.empty();
        const oldTags = oldNote?.tags ?? NoteTagList.empty();

        const removeTags = oldTags.remove(newTags);
        const addTags = newTags.remove(oldTags);

        const commitStack: Commit[] = [];

        for (const tag of removeTags) {
            const currentIds = this.getIdsByTag(tag.value);
            if (!currentIds.has(noteId)) {
                throw new IssueError({
                    title: "NoteStore Error",
                    layer: "app",
                    location: "NoteStore._upsertNoteTagIndex()",
                    message: `note(${noteId.value}) has tag(${tag.value}), but ids by tag index has not this note id`,
                    severity: "fatal",
                });
            }

            commitStack.push(() => {
                let nextIds = currentIds;
                nextIds = nextIds.remove(noteId);

                let nextTagList = this.getTagList();

                if (nextIds.length === 0) {
                    this._tagRegistry.delete(tag.value);
                    nextTagList = nextTagList.remove(tag);
                } else {
                    this._tagRegistry.set(tag.value, nextIds);
                }

                this._tagList = nextTagList;
                this._listeners["tag-removed"].forEach(l => l(noteId, tag));
            });
        }

        for (const tag of addTags) {
            commitStack.push(() => {
                let nextIds = this.getIdsByTag(tag.value) || NoteIdList.empty();
                nextIds = nextIds.add(noteId);
                this._tagRegistry.set(tag.value, nextIds);

                let nextTagList = this.getTagList();
                nextTagList = nextTagList.add(tag);
                this._tagList = nextTagList;

                this._listeners["tag-added"].forEach(l => l(noteId, tag));
            });
        }

        return () => {
            commitStack.forEach(c => c());
        };
    }

    private _changeNoteListMap(noteId: NoteId, { newNote, oldNote }: {
        newNote?: AnyNote,
        oldNote?: AnyNote
    }): Commit {
        if (!newNote && !oldNote) {
            throw new Error("Unexpected Error NoteStore: Both newNote and oldNote are undefined.");
        }

        const changeNoteList = (type: NoteListType, qualifies: (note: AnyNote) => boolean) => {
            const wasIncluded = oldNote ? qualifies(oldNote) : false;
            const isIncluded = newNote ? qualifies(newNote) : false;

            if (wasIncluded === isIncluded) {
                return () => { };
            }

            const currentList = this.getNoteList(type);

            return () => {
                let nextList = currentList;

                if (isIncluded) {
                    nextList = nextList.add(noteId);
                    this._noteListMap[type] = nextList;
                    this._listeners["note-list-added"].forEach(l => l(noteId, type));
                } else {
                    nextList = nextList.remove(noteId)
                    this._noteListMap[type] = nextList;
                    this._listeners["note-list-removed"].forEach(l => l(noteId, type));
                }
            };
        }

        const commitStack: Commit[] = [];

        commitStack.push(
            changeNoteList("topNote", note => note.isTop())
        );
        commitStack.push(
            changeNoteList("unresolved", note => {
                if (AnyNoteDS.hasResolvedAt(note)) {
                    return note.isUnresolved();
                } else {
                    return false;
                }
            })
        )

        return () => {
            for (const c of commitStack) {
                c();
            }
        }
    }

    private _getSource(id: string) {
        const source = this._registry.get(id);

        if (!source) {
            throw new IssueError({
                title: "NoteStore Error",
                layer: "app",
                location: "NoteStore._getSource()",
                message: `Not found note source, id: ${id}`
            });
        }

        return source;
    }

    private _getValidNoteSource(note: AnyNote): NoteSource {
        const noteSource = this._getSource(note.id.value);
        const path = note.path.value;
        if (path !== noteSource.path) {
            throw new IssueError({
                title: "Invalid note source path.",
                layer: "app",
                location: "NoteStore._getValidNoteSource()",
                message: joinLines([
                    `not equals path`,
                    `arg'note path: ${path}`,
                    `source'note path: ${noteSource.path}`
                ])
            });
        }

        const version = note.entryVersion;
        if (version !== noteSource.entryVersion) {
            throw new IssueError({
                title: "Invalid note source entry version",
                layer: "app",
                location: "NoteStore._getValidNoteSource()",
                message: joinLines([
                    `not equals entry version`,
                    `arg'note path: ${path}`,
                    `source'note path: ${noteSource.path}`
                ])
            });
        }

        return noteSource;
    }

    private _validateNoteName(id: string, name: string) {
        const idByIndex = this.getIdByName(name);
        if (id !== idByIndex) {
            throw new IssueError({
                title: "Invalid note name",
                layer: "app",
                location: "NoteStore._validateNoteName()",
                message: joinLines([
                    `Id dose not equals.`,
                    `name: ${name}`,
                    `arg's id: ${id}`,
                    `id by name index: ${idByIndex}`
                ]),
                severity: "fatal",
            });
        }
    }

    private _validateNewNoteEqualsToOldNote(newNote: AnyNote, oldNote: AnyNote) {
        if (!newNote.id.equals(oldNote.id)) {
            throw new IssueError({
                title: "Notes is different to update.",
                layer: "app",
                location: "NoteStore._validateNewNoteEqualsToOldNote()",
                message: joinLines([
                    `new note not equals old note.`,
                    `new note path: ${newNote.path.value}`,
                    `old note path: ${oldNote.path.value}`
                ])
            });
        }
    }

    private _validateNoteEntryVersionToUpdate(newNote: AnyNote, oldNote: AnyNote) {
        if (newNote.entryVersion !== oldNote.entryVersion + 1) {
            throw new IssueError({
                title: "Invalid note entry version to update",
                layer: "app",
                location: "NoteStore._validateNoteEntryVersionToUpdate()",
                message: joinLines([
                    "New and old versions are not consecutive.",
                    `source version: ${newNote.entryVersion},`,
                    `new version: ${oldNote.entryVersion},`,
                    `update: ${newNote.path.value} -> ${oldNote.path.value}. `
                ])
            });
        }
    }

    private _validateOutlinkSource(
        outlinkSource: NoteSource,
        rootId: NoteId,
        key: AnyNoteSemanticOutlinksKey
    ) {
        const inlinks = outlinkSource.inlinks[key];
        if (inlinks === undefined || !inlinks.has(rootId)) {
            throw new IssueError({
                title: "NoteStore Error",
                layer: "app",
                location: "NoteStore._validateOutlinkSource()",
                message: `root note(${rootId.value}) out link to note(${outlinkSource.id}), but outlink note source has not root note id in inlinks.`,
                severity: "fatal",
            });
        }
    }
}