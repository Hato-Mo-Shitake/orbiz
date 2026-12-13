/* eslint-disable no-restricted-imports -- indexでは無視 */

// import { filterNotes } from "./internal/any-note/any-note-filter.service";
import { constructNote, createAnyNote, removeSemanticOutlinks, toAllAnyEntryDto, updateAnyNote } from "./internal/any-note/any-note.service";
import { extractNoteDate, extractNoteDateRecord, extractNoteDates, extractNoteSemanticOutlinks, extractNoteSemanticOutlinksRecord, extractPriority, extractWeight, } from "./internal/any-note/extract-note-field.service";
import { hasCreators, hasDueAt, hasPriority, hasResolvedAt, hasStartedAt, hasTaskStatus, hasWeight } from "./internal/any-note/has-note-field.service";
import { groupNotesByDate, groupNotesByKind, toTreeBySemanticLink } from "./internal/any-note/note-collection.service";
import { validateCreatedNote, validateUpdatedNote } from "./internal/any-note/validate-note.service";


export { Note } from "./internal/note";

/**
 * note
 */
export { NoteIdList } from "./internal/note-id-list.vo";
export { NoteId } from "./internal/note-id.vo";
export { NoteNameList } from "./internal/note-name-list.vo";
export { NoteName } from "./internal/note-name.vo";
export { NotePath } from "./internal/note-path.vo";
export { NoteTagList } from "./internal/note-tag-list.vo";
export { NoteTag } from "./internal/note-tag.vo";
export { boardNoteKindList, isBoardNoteKind, isMyNoteKind, isNoteKind, myNoteKindList, noteKindList } from "./internal/note.const";
export type { BoardNoteKind, MyNoteKind, NoteCoreDateKey, NoteEntry, NoteKind, NoteSemanticOutlinksKey } from "./internal/note.types";

/**
 * my-note
 */
export { CreatoriumNote } from "./internal/my-note/creatorium/creatorium-note";
export { FaqNote } from "./internal/my-note/faq/faq-note";
// export { GalleryNote } from "./internal/my-note/gallery/gallery-note";
// export type { GalleryNoteEntry, GalleryNoteSemanticOutLinksKey } from "./internal/my-note/gallery/gallery-note.types";
export { KnowledgeNote } from "./internal/my-note/knowledge/knowledge-note";
export type { KnowledgeNoteEntry } from "./internal/my-note/knowledge/knowledge-note.types";
export { noteWeightList } from "./internal/my-note/my-note.const";
export type { AnyMyNote, AnyMyNoteEntry, MyNoteEntry, NoteWeightValue } from "./internal/my-note/my-note.types";
export { NoteWeight } from "./internal/my-note/note-weight.vo";

/**
 * board-note
 */
export { notePriorityList } from "./internal/board-note/board-note.const";
export type { AnyBoardNote, AnyBoardNoteEntry, BoardNoteDateKey, BoardNoteEntry, NotePriorityValue } from "./internal/board-note/board-note.types";
export { MemoNote } from "./internal/board-note/memo/memo-note";
export { NotePriority } from "./internal/board-note/note-priority.vo";
export { NoticeNote } from "./internal/board-note/notice/notice-note";
export { ScheduleNote } from "./internal/board-note/schedule/schedule-note";
export { TaskNote } from "./internal/board-note/task/task-note";
export { taskStatusList } from "./internal/board-note/task/task-note.const";
export type { TaskNoteEntry } from "./internal/board-note/task/task-note.types";
export { TaskStatus } from "./internal/board-note/task/task-status";
/**
 * any-note
 */
// export type { FilterAnyNoteCondition, FilterBoardNoteCondition, FilterGalleryNoteCondition, FilterKnowledgeNoteCondition, FilterMyNoteCondition, FilterNoteCondition, FilterTaskNoteCondition } from "./internal/any-note/any-note-filter.types";
export { anyNoteDateKeys, anyNoteSemanticDateKeys, anyNoteSemanticOutlinksKeys, isAnyNoteSemanticOutlinksKey, noteDatesKeysMap, noteSemanticDateKeysMap, noteSemanticOutlinkKeysMap } from "./internal/any-note/any-note.const";
export type { AllAnyNoteMetadata, AnyNote, AnyNoteDateKey, AnyNoteEntry, AnyNoteSemanticDateKey, AnyNoteSemanticDateRecord, AnyNoteSemanticOutlinksKey, AnyNoteSemanticOutlinksRecord, NewAnyNoteParams, NewCreatoriumParams, NewFaqParams, NewKnowledgeNoteParams, NewMemoNoteParams, NewNoticeNoteParams, NewScheduleNoteParams, NewTaskNoteParams, NoteFilter } from "./internal/any-note/any-note.types";
export { NoteCollection } from "./internal/any-note/note-collection";
export { NoteTreeCollection } from "./internal/any-note/note-tree-collection";
// service

export class AnyNoteDS {
    static createAnyNote = createAnyNote;
    static updateAnyNote = updateAnyNote;
    static constructNote = constructNote

    static extractWeight = extractWeight;
    static extractPriority = extractPriority;
    static extractNoteSemanticOutlinks = extractNoteSemanticOutlinks;
    static extractNoteSemanticOutlinksRecord = extractNoteSemanticOutlinksRecord;
    static extractNoteDate = extractNoteDate;
    static extractNoteDates = extractNoteDates;
    static extractNoteDateRecord = extractNoteDateRecord;

    static hasWeight = hasWeight;
    static hasPriority = hasPriority;
    static hasCreators = hasCreators;
    static hasStartedAt = hasStartedAt;
    static hasDueAt = hasDueAt;
    static hasResolvedAt = hasResolvedAt;
    static hasTaskStatus = hasTaskStatus;

    // static tryGetNoteWithResolvedAt = tryGetNoteWithResolvedAt;

    static toAllAnyEntryDto = toAllAnyEntryDto;

    static removeSemanticOutlinks = removeSemanticOutlinks

    static toTreeBySemanticLink = toTreeBySemanticLink
    static groupNotesByKind = groupNotesByKind
    static groupNotesByDate = groupNotesByDate;

    static validateCreatedNote = validateCreatedNote;
    static validateUpdatedNote = validateUpdatedNote;
}

/* eslint-enable no-restricted-imports -- indexでは無視 */

