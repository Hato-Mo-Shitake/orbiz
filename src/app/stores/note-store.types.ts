import { Unsubscribe } from "../../_shared/types";
import { AnyNoteSemanticOutlinksKey, NoteId, NoteIdList, NoteKind, NoteName, NoteNameList, NotePath, NoteTag, NoteTagList } from "../../domain/note";

export type NoteIndexMap = {
    registry: NoteRegistry,
    nameRegistry: NoteNameRegistry,
    tagRegistry: NoteTagRegistry,
    tagList: NoteTagList,
    noteListMap: NoteListMap,
    noteNameListMap: NoteNameListMap,
}

export type NoteLinksRecord = Record<AnyNoteSemanticOutlinksKey, NoteIdList | undefined>;

export type NoteSource = {
    id: string
    path: string
    inlinks: NoteLinksRecord,
    unsemanticOutlinks?: NoteIdList,
    entryVersion: number
};

/**
 * id -> source
 */
export type NoteRegistry = Map<string, NoteSource>;

/**
 * name -> id
 */
export type NoteNameRegistry = Map<string, string>;

/**
 * tag name -> id list
 */
export type NoteTagRegistry = Map<string, NoteIdList>;

// NOTE: note domainはinlinksの存在を認識しないから、ここに定義
export type NoteSemanticInlinksRecord = Record<AnyNoteSemanticOutlinksKey, NoteIdList>;

export type NoteListType = "master" | "unresolved";
// type -> list
export type NoteListMap = Record<NoteListType, NoteIdList>;
// kind -> list
export type NoteNameListMap = Record<NoteKind, NoteNameList>;


export type NoteIndex = NoteIdIndex
    & NoteEntryVersionIndex
    & NoteNameIndex
    & NotePathIndex
    & NoteTagIndex
    & NoteListIndex
    & NoteInlinksIndex
    & NoteUnsemanticOutlinksIndex;

export interface NoteIdIndex {
    findIdByName(name: string): string | undefined;
    getIdByName(name: string): string;

    findIdByPath(path: string): string | undefined;
    getIdByPath(path: string): string;
}

export interface NoteEntryVersionIndex {
    findEntryVersion(id: string): number | undefined;
    getEntryVersion(id: string): number;
}

export type HandleNoteNameChanged = (id: NoteId, diff: { newName?: NoteName, oldName?: NoteName }) => unknown;
export interface NoteNameIndex {
    findName(id: string): string | undefined;
    getName(id: string): string;

    getNameList(kind: NoteKind): NoteNameList;

    onNameChanged(listener: HandleNoteNameChanged): Unsubscribe;
}
// export type HandleNoteNameChanged = (id: NoteId, diff: { newName?: NoteName, oldName?: NoteName }) => unknown;
// export type HandleNoteNameListChanged = (id: NoteId, name: NoteName, kind: NoteKind) => unknown;
// export interface NoteNameStore extends NoteNameIndex {
//     onNameChanged(listener: HandleNoteNameChanged): Unsubscribe;
//     // onNameListAdded(listener: HandleNoteNameListChanged): Unsubscribe;
//     // onNameListRemoved(listener: HandleNoteNameListChanged): Unsubscribe;
// }

export type HandleNotePathChanged = (id: NoteId, diff: { newPath?: NotePath, oldPath?: NotePath }) => unknown;
export interface NotePathIndex {
    findPath(id: string): string | undefined;
    getPath(id: string): string;

    onPathChanged(listener: HandleNotePathChanged): Unsubscribe;
}
// export type HandleNotePathChanged = (id: NoteId, diff: { newPath?: NotePath, oldPath?: NotePath }) => unknown;
// export interface NotePathStore extends NotePathIndex {
//     onPathChanged(listener: HandleNotePathChanged): Unsubscribe;
// }

export type HandleNoteTagChanged = (id: NoteId, tag: NoteTag) => unknown;
export interface NoteTagIndex {
    getIdsByTag(tag: string): NoteIdList | undefined;
    getTagList(): NoteTagList;

    onTagAdded(listener: HandleNoteTagChanged): Unsubscribe;
    onTagRemoved(listener: HandleNoteTagChanged): Unsubscribe;
}
// export type HandleNoteTagChanged = (id: NoteId, tag: NoteTag) => unknown;
// export interface NoteTagStore extends NoteTagIndex {
//     onTagAdded(listener: HandleNoteTagChanged): Unsubscribe;
//     onTagRemoved(listener: HandleNoteTagChanged): Unsubscribe;
// }

export type HandleNoteListChanged = (id: NoteId, type: NoteListType) => unknown;
export interface NoteListIndex {
    getNoteList(type: NoteListType): NoteIdList;

    onNoteListAdded(listener: HandleNoteListChanged): Unsubscribe;
    onNoteListRemoved(listener: HandleNoteListChanged): Unsubscribe
}
// export type HandleNoteListChanged = (id: NoteId, type: NoteListType) => unknown;
// export interface NoteListStore extends NoteListIndex {
//     onNoteListAdded(listener: HandleNoteListChanged): Unsubscribe;
//     onNoteListRemoved(listener: HandleNoteListChanged): Unsubscribe
// }

export type HandleInlinksChanged = (id: NoteId, key: AnyNoteSemanticOutlinksKey, newLinks: NoteIdList | undefined, oldLinks: NoteIdList | undefined) => unknown;
export interface NoteInlinksIndex {
    findInlinks(id: string): NoteLinksRecord | undefined;
    getInlinks(id: string): NoteLinksRecord;

    onInlinksChanged(listener: HandleInlinksChanged): Unsubscribe;
}
// export type HandleInlinksChanged = (id: NoteId, key: AnyNoteSemanticOutlinksKey, newLinks: NoteIdList | undefined, oldLinks: NoteIdList | undefined) => unknown;
// export interface NoteInlinksStore extends NoteInlinksIndex {
//     onInlinksChanged(listener: HandleInlinksChanged): Unsubscribe;
// }

export type HandleUnsemanticOutlinksChanged = (id: NoteId, diff: { newLinks?: NoteIdList, oldLinks?: NoteIdList }) => unknown;
export interface NoteUnsemanticOutlinksIndex {
    getUnsemanticOutlinks(id: string): NoteIdList | undefined;
    onUnsemanticOutlinksChanged(listener: HandleUnsemanticOutlinksChanged): Unsubscribe;
}
// export type HandleUnsemanticOutlinksChanged = (id: NoteId, diff: { newLinks?: NoteIdList, oldLinks?: NoteIdList }) => unknown;
// export interface NoteUnsemanticOutlinksStore extends NoteUnsemanticOutlinksIndex {
//     onUnsemanticOutlinksChanged(listener: HandleUnsemanticOutlinksChanged): Unsubscribe;
// }