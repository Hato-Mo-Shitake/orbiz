/* eslint-disable no-restricted-imports -- indexでは無視 */


import { PlainDateList } from "../../_shared/plain-date-list.vo";
import { NoteId, NoteIdList, NoteNameList, NotePath } from "../../domain/note";
import { DRecordNoteIdsKey } from "../../domain/note-sub/d-record";
import { IoMap } from "../io/io.types";
import { OrbizResolver } from "../orbiz-resolver.types";
import { StoreMap } from "../stores/store.types";
import { CreateNote } from "./internal/command/create-note";
import { SaveDRecord } from "./internal/command/save-d-record";
import { TrashNote } from "./internal/command/trash-note";
import { UpdateNote } from "./internal/command/update-note";
import { aggregateDRecords } from "./internal/query/aggregate-d-records";
import { findNotes, getNotes } from "./internal/query/get-notes";
import { readNote } from "./internal/query/read-note";
import { searchNoteByDate } from "./internal/query/search-note-by-date";
import { searchNoteByKind } from "./internal/query/search-note-by-kind";
import { searchNoteByLinkNote } from "./internal/query/search-note-by-link-note";
import { searchNoteByRootNote } from "./internal/query/search-note-by-root-note";
import { searchNoteByTag } from "./internal/query/search-note-by-tag";
import { SearchNoteByDateRequest, SearchNoteByKindRequest, SearchNoteByLinkNoteRequest, SearchNoteByRootNoteRequest, SearchNoteByTagRequest } from "./search-note.types";

export class CommandMap {
    readonly createNote: CreateNote;
    readonly updateNote: UpdateNote;
    readonly trashNote: TrashNote;
    readonly saveDRecord: SaveDRecord;

    constructor(
        storeMap: StoreMap,
        ioMap: IoMap,
        orbizResolver: OrbizResolver
    ) {
        const {
            noteStore,
            renamedFileValidationStore,
            issueStore,
            logStore,
            orbizSettingStore
        } = storeMap;
        const { noteIo, dRecordIo } = ioMap;


        const saveDRecord = new SaveDRecord({
            dRecordIo,
            orbizSettingIndex: orbizSettingStore,
            issueStore,
            logStore
        });
        this.saveDRecord = saveDRecord;

        this.createNote = new CreateNote({
            saveDRecord,
            noteIo,
            dRecordIo,
            noteStore,
            renamedFileValidationStore,
            issueStore,
            logStore,
            orbizSettingIndex: orbizSettingStore,
            orbizResolver,
        });

        const updateNote = new UpdateNote({
            saveDRecord,
            noteIo,
            dRecordIo,
            noteStore,
            renamedFileValidationStore,
            issueStore,
            logStore,
            orbizSettingIndex: orbizSettingStore,
            orbizResolver
        });
        this.updateNote = updateNote;

        this.trashNote = new TrashNote({
            saveDRecord,
            updateNote,
            noteIo,
            dRecordIo,
            noteStore,
            renamedFileValidationStore,
            issueStore,
            logStore,
            orbizSettingIndex: orbizSettingStore,
            orbizResolver
        });
    }
}

export class QueryMap {

    constructor(
        private _storeMap: StoreMap,
        private _ioMap: IoMap,
        private _orbizResolver: OrbizResolver
    ) {

    }

    readNote(src: NoteId | NotePath) {
        const { noteIo } = this._ioMap;
        const { noteStore, issueStore, logStore } = this._storeMap;
        return readNote({
            noteIo,
            notePathIndex: noteStore,
            issueStore,
            logStore
        })(src);
    }

    getNotes(src: NoteIdList | NoteNameList) {
        const { noteStore, issueStore, logStore } = this._storeMap;
        return getNotes({
            orbizResolver: this._orbizResolver,
            noteIdIndex: noteStore,
            issueStore,
            logStore
        })(src);
    }
    findNotes(src: NoteIdList | NoteNameList) {
        const { noteStore, issueStore, logStore } = this._storeMap;
        return findNotes({
            orbizResolver: this._orbizResolver,
            noteIdIndex: noteStore,
            issueStore,
            logStore
        })(src);
    }

    aggregateDRecords(request: {
        dateList: PlainDateList,
        keys?: DRecordNoteIdsKey[],
    }) {
        const { issueStore, logStore } = this._storeMap;
        return aggregateDRecords({
            orbizResolver: this._orbizResolver,
            issueStore,
            logStore
        })(request);
    }

    searchNoteByDate(request: SearchNoteByDateRequest) {
        const { noteStore, issueStore, logStore } = this._storeMap;
        return searchNoteByDate({
            orbizResolver: this._orbizResolver,
            noteIdIndex: noteStore,
            issueStore,
            logStore,
        })(request)
    }
    searchNoteByKind(request: SearchNoteByKindRequest) {
        const { noteStore, issueStore, logStore } = this._storeMap;
        return searchNoteByKind({
            orbizResolver: this._orbizResolver,
            noteIndex: noteStore,
            logStore,
            issueStore,
        })(request);
    }
    searchNoteByTag(request: SearchNoteByTagRequest) {
        const { noteStore, issueStore, logStore } = this._storeMap;
        return searchNoteByTag({
            orbizResolver: this._orbizResolver,
            noteIndex: noteStore,
            logStore,
            issueStore,
        })(request);
    }

    searchNoteByLinkNote(request: SearchNoteByLinkNoteRequest) {
        const { noteStore, issueStore, logStore } = this._storeMap;
        return searchNoteByLinkNote({
            orbizResolver: this._orbizResolver,
            noteIndex: noteStore,
            logStore,
            issueStore,
        })(request);
    }
    searchNoteByRootNote(request: SearchNoteByRootNoteRequest) {
        const { noteStore, issueStore, logStore } = this._storeMap;
        return searchNoteByRootNote({
            orbizResolver: this._orbizResolver,
            noteIndex: noteStore,
            logStore,
            issueStore,
        })(request);
    }
}

/* eslint-enable no-restricted-imports -- indexでは無視 */