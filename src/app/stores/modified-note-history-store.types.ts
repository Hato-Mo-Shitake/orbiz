import { Listener, Unsubscribe } from "../../_shared/types";
import { NoteIdList } from "../../domain/note";

export interface ModifiedNoteHistoryIndex {
    get(): NoteIdList;
    subscribe(listener: Listener): Unsubscribe;
}