import { PlainDateList } from "../../_shared/plain-date-list.vo";
import { AnyNoteSemanticOutlinksKey, NoteId, NoteIdList, NoteKind, NoteTagList } from "../../domain/note";
import { DRecordNoteIdsKey } from "../../domain/note-sub/d-record";

export type SearchNoteByDateRequest = {
    dates: PlainDateList,
    inKeys?: DRecordNoteIdsKey[],
}

export type SearchNoteByKindRequest = {
    inKinds: NoteKind[],
}

export type SearchNoteByLinkNoteRequest = {
    noteIds: NoteIdList | NoteId,
    inKeys: readonly AnyNoteSemanticOutlinksKey[]
    direction: "inlink" | "outlink"
    type?: "union" | "intersect"
    // dataType: DataType,
}

export type SearchNoteByTagRequest = {
    tags: NoteTagList,
    type: "union" | "intersect",
}

export type SearchNoteByRootNoteRequest = {
    rootNoteId: NoteId,
    key: AnyNoteSemanticOutlinksKey,
    depth?: number | "infinity",
    direction?: "inlink" | "outlink"
}