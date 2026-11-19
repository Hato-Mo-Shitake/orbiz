import { Listener, Unsubscribe } from "../../_shared/types";
import { NoteId } from "../../domain/note";
import { DRecordId } from "../../domain/note-sub/d-record";
import { OrbizFileType } from "../orbiz.types";
import { ActiveOrbizFileHistoryIndex } from "./active-orbiz-file-history-store.types";

export class ActiveOrbizFileHistoryStore implements ActiveOrbizFileHistoryIndex {
    private readonly _listeners: Set<Listener> = new Set();
    private _history: (NoteId | DRecordId)[] = [];

    private _latestActiveNoteId: NoteId | undefined;
    private _latestActiveDRecordId: DRecordId | undefined;

    constructor(private readonly _historySize = 100) { }

    get(): (NoteId | DRecordId)[] {
        return this._history;
    }

    getLatest(type: "d-record"): DRecordId | undefined;
    getLatest(type: "note"): NoteId | undefined;
    getLatest(): NoteId | DRecordId | undefined;
    getLatest(type?: OrbizFileType): NoteId | DRecordId | undefined {
        if (type === undefined) return this._history[0];

        switch (type) {
            case "note":
                return this._latestActiveNoteId;
            case "d-record":
                return this._latestActiveDRecordId;
        }
    }

    subscribe(listener: Listener): Unsubscribe {
        this._listeners.add(listener);
        return () => this._listeners.delete(listener);
    }

    set(openedId: NoteId | DRecordId) {
        if (openedId instanceof NoteId) {
            this._latestActiveNoteId = openedId;
        } else if (openedId instanceof DRecordId) {
            this._latestActiveDRecordId = openedId;
        }

        const next = [
            openedId,
            ...this._history.filter(id => id.value !== openedId.value)
        ];

        if (next.length > this._historySize) {
            this._history = next.slice(0, this._historySize);
        } else {
            this._history = next;
        }

        this._notify();
    }

    private _notify(): void {
        this._listeners.forEach(l => l());
    }
}