import { ActiveOrbizFileHistoryStore } from "./active-orbiz-file-history-store";
import { ActiveOrbizFileHistoryIndex } from "./active-orbiz-file-history-store.types";
import { IssueStore } from "./issue-store";
import { IssueIndex } from "./issue-store.types";
// import { LatestActiveOrbizFileStore } from "./latest-active-orbiz-file-store";
// import { LatestActiveOrbizFileIndex } from "./latest-active-orbiz-file-store.types";
import { LogStore } from "./log-store";
import { LogIndex } from "./log-store.types";
import { ModifiedNoteHistoryStore } from "./modified-note-history-store";
import { ModifiedNoteHistoryIndex } from "./modified-note-history-store.types";
import { NoteStore } from "./note-store";
import { NoteIndex } from "./note-store.types";
import { OpenedFileStore } from "./opened-file-store";
import { OpenedFileIndex } from "./opened-file-store.types";
import { OrbizSettingIndex, OrbizSettingStore } from "./orbiz-setting-store.types";
import { RenamedFileHistoryStore, RenamedFileValidationStore } from "./renamed-file-history-store";
import { RenamedFileHistoryIndex } from "./renamed-file-history-store.types";
import { TodayStore } from "./today-store";
import { TodayIndex } from "./today-store.types";



export type IndexMap = {
    activeOrbizFileHistoryIndex: ActiveOrbizFileHistoryIndex,
    orbizSettingIndex: OrbizSettingIndex
    noteIndex: NoteIndex
    todayIndex: TodayIndex,
    modifiedNoteHistoryIndex: ModifiedNoteHistoryIndex
    renamedFileHistoryIndex: RenamedFileHistoryIndex
    // latestActiveOrbizFileIndex: LatestActiveOrbizFileIndex,
    openedFileIndex: OpenedFileIndex,
    issueIndex: IssueIndex,
    logIndex: LogIndex,
}
export type StoreMap = {
    activeOrbizFileHistoryStore: ActiveOrbizFileHistoryStore,
    orbizSettingStore: OrbizSettingStore,
    noteStore: NoteStore,

    // noteIndexStore: NoteIndexStore,
    // noteUnsemanticOutlinksStore: NoteUnsemanticOutlinksStore,

    todayStore: TodayStore,

    modifiedNoteHistoryStore: ModifiedNoteHistoryStore,
    // entryModifiedDRecordHistoryStore: EntryModifiedDRecordHistoryStore,

    renamedFileHistoryStore: RenamedFileHistoryStore,
    renamedFileValidationStore: RenamedFileValidationStore,

    // latestActiveOrbizFileStore: LatestActiveOrbizFileStore,

    openedFileStore: OpenedFileStore,
    // openedNoteStore: OpenedNoteStore,
    // openedDRecordStore: OpenedDRecordStore,

    issueStore: IssueStore,
    logStore: LogStore,
}