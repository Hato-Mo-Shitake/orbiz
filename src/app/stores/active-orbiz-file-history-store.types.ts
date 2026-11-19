import { Listener, Unsubscribe } from "../../_shared/types";
import { NoteId } from "../../domain/note";
import { DRecordId } from "../../domain/note-sub/d-record";

export interface ActiveOrbizFileHistoryIndex {
    get(): (NoteId | DRecordId)[];

    getLatest(type: "d-record"): DRecordId | undefined;
    getLatest(type: "note"): NoteId | undefined;
    getLatest(): NoteId | DRecordId | undefined;

    subscribe(listener: Listener): Unsubscribe;
}