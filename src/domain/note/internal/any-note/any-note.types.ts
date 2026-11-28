import { DateTime } from "../../../../_shared/date-time.vo";
import { PlainDateList } from "../../../../_shared/plain-date-list.vo";
import { AnyBoardNote, AnyBoardNoteEntry } from "../board-note/board-note.types";
import { MemoNoteEntry } from "../board-note/memo/memo-note.types";
import { NotePriority } from "../board-note/note-priority.vo";
import { NoticeNoteEntry } from "../board-note/notice/notice-note.types";
import { ScheduleNoteEntry } from "../board-note/schedule/schedule-note.types";
import { TaskNoteEntry } from "../board-note/task/task-note.types";
import { TaskStatus } from "../board-note/task/task-status";
import { CreatoriumNoteEntry } from "../my-note/creatorium/creatorium-note.types";
import { FaqNoteEntry } from "../my-note/faq/faq-note.types";
import { GalleryNoteEntry } from "../my-note/gallery/gallery-note.types";
import { KnowledgeNoteEntry } from "../my-note/knowledge/knowledge-note.types";
import { AnyMyNote, AnyMyNoteEntry } from "../my-note/my-note.types";
import { NoteWeight } from "../my-note/note-weight.vo";
import { NoteIdList } from "../note-id-list.vo";
import { NoteName } from "../note-name.vo";
import { NoteTagList } from "../note-tag-list.vo";
import { NoteKind } from "../note.types";
import { anyNoteDateKeys, anyNoteSemanticDateKeys, anyNoteSemanticOutlinksKeys } from "./any-note.const";


// 以下だとkind補完が効かなくなる箇所がある
// Omit<AnyNoteEntry, "id" | "createdAt" | "entryModifiedAt" | "path" | "entryVersion"> & { name: NoteName },

/**
 * New note params for create or update
 */
export type NewAnyNoteParams =
    | NewKnowledgeNoteParams | NewGalleryNoteParams | NewCreatoriumParams | NewFaqParams
    | NewTaskNoteParams | NewScheduleNoteParams | NewNoticeNoteParams | NewMemoNoteParams;

type omitType = "id" | "createdAt" | "entryModifiedAt" | "path" | "entryVersion";
type NewNoteParams<TEntry> = Omit<TEntry, omitType> & { name: NoteName };

export type NewKnowledgeNoteParams = Omit<KnowledgeNoteEntry, omitType> & { name: NoteName };
export type NewGalleryNoteParams = NewNoteParams<GalleryNoteEntry>;
export type NewCreatoriumParams = NewNoteParams<CreatoriumNoteEntry>;
export type NewFaqParams = NewNoteParams<FaqNoteEntry>;

export type NewTaskNoteParams = NewNoteParams<TaskNoteEntry>;
export type NewScheduleNoteParams = NewNoteParams<ScheduleNoteEntry>;
export type NewNoticeNoteParams = NewNoteParams<NoticeNoteEntry>;
export type NewMemoNoteParams = NewNoteParams<MemoNoteEntry>;

/**
 * Any note
 */

export type AnyNote = AnyMyNote | AnyBoardNote;
export type AnyNoteSemanticOutlinksKey = typeof anyNoteSemanticOutlinksKeys[number];
export type AnyNoteDateKey = typeof anyNoteDateKeys[number];
export type AnyNoteSemanticDateKey = typeof anyNoteSemanticDateKeys[number];

export type AnyNoteEntry = AnyMyNoteEntry | AnyBoardNoteEntry;

export type AnyNoteSemanticOutlinksRecord = Record<AnyNoteSemanticOutlinksKey, NoteIdList | undefined>;

export type AnyNoteSemanticDateRecord = Record<AnyNoteSemanticDateKey, DateTime | null | undefined>;
export type AnyNoteDateRecord = Record<AnyNoteDateKey, DateTime | null | undefined>

// export type AnyNoteMetadataKey =
//     | "tags"
//     | "belongsTo" | "references" | "creators"
//     | "resolvesAt" | "startedAt" | "dueAt"
//     | "weight" | "priority";

export type AllAnyNoteMetadata = {
    tags?: NoteTagList,

    resolvedAt?: DateTime | null,
    startedAt?: DateTime | null,
    dueAt?: DateTime | null,
    // semanticDateRecord?: AnyNoteSemanticDateRecord,

    belongsTo?: NoteIdList,
    references?: NoteIdList,
    creators?: NoteIdList,
    // semanticOutlinksRecord?: AnyNoteSemanticOutlinksRecord,

    weight?: NoteWeight,
    priority?: NotePriority,

    status?: TaskStatus // NOTE: 他のstatusが追加された場合は、TaskStatus|MemoStatus のようにする。
}
export type AllAnyEntryDto = {
    path: string,

    id: string,
    entryVersion: number,
    createdAt: string,
    entryModifiedAt: string,
    kind: string,

    tags: string[],

    startedAt?: string | null,
    dueAt?: string | null,
    resolvedAt?: string | null,

    belongsTo: string[],
    references: string[],
    creators?: string[],

    weight?: string,
    priority?: string,

    status?: string,
}

// export type NoteWithResolvedAt = Extract<
//     AnyNote,
//     { resolvedAt: DateTime | null }
// >;


/**
 * Filter
 */

// type NoteStateFilter = {
//     state: "master" | "resolved" | "unresolved",
//     type: "include" | "exclude",
// }
export type NoteStateFilter = {
    states: {
        state: "master" | "resolved" | "unresolved",
        type: "include" | "exclude",
    }[],
    type: "union" | "intersect"
}
type FilterNoteByTagCondition = {
    tags: NoteTagList,
    type: "union" | "intersect",
}

type FilterNoteByDateCondition = {
    inDates: PlainDateList,
    inKeys?: AnyNoteDateKey[],
}

type FilterNoteBySemanticOutlinkCondition = {
    noteIds: NoteIdList,
    inKeys?: AnyNoteSemanticOutlinksKey[],
    type: "union" | "intersect"
}

type FilterNoteByWeightCondition = {
    inWeights: NoteWeight[],
}

type NoteByPriorityFilter = {
    inPriorities: NotePriority[],
}

type NoteByKindFilter = {
    inKinds: NoteKind[];
}

export type NoteFilter = {
    kind?: NoteByKindFilter,
    tag?: FilterNoteByTagCondition,
    semanticOutlink?: FilterNoteBySemanticOutlinkCondition,
    state?: NoteStateFilter,
    date?: FilterNoteByDateCondition,
    weight?: FilterNoteByWeightCondition,
    priority?: NoteByPriorityFilter,
}

/**
 * Sorter
 */
export type NoteByDateSorter = {
    type: "date",
    dateKey: AnyNoteDateKey,
    order: "asc" | "desc"
}

export type NoteSorter = NoteByDateSorter;
