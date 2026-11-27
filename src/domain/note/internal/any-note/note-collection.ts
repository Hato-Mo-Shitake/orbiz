import { DateTime } from "../../../../_shared/date-time.vo";
import { NoteIdList } from "../note-id-list.vo";
import { AnyNote, NoteFilter, NoteSorter } from "./any-note.types";
import { filterNote, filterNoteState } from "./filter-note.service";
import { sortNotesByDate } from "./sort-note.service";

export class NoteCollection implements Iterable<AnyNote> {
    private _notes: AnyNote[];

    private _lazyIds: NoteIdList | undefined = undefined;

    private constructor(notes: AnyNote[]) {
        this._notes = notes;
    }

    static from(notes: AnyNote[]): NoteCollection {
        return new NoteCollection(notes);
    }

    get length(): number {
        return this._notes.length;
    }

    get value(): readonly AnyNote[] {
        return this._notes;
    }

    get ids(): NoteIdList {
        if (!this._lazyIds) {
            this._lazyIds = NoteIdList.fromNoteIdArray(this._notes.map(note => note.id));
        }

        return this._lazyIds;
    }

    isNotEmpty(): boolean {
        return !this.isEmpty();
    }
    isEmpty(): boolean {
        return this.length === 0;
    }

    add(notes: AnyNote | AnyNote[]) {
        if (Array.isArray(notes)) {
            return NoteCollection.from([
                ...this._notes,
                ...notes
            ])
        } else {
            return NoteCollection.from([
                ...this._notes,
                notes
            ])
        }
    }

    toArray(): AnyNote[] {
        return [...this._notes];
    }

    filter(condition: NoteFilter, now: DateTime): NoteCollection {
        return NoteCollection.from(
            [...this._notes].filter(note => filterNote(note, condition, now))
        );
    }

    excludeResolved(): NoteCollection {
        return NoteCollection.from(
            this._notes.filter(filterNoteState({
                states: [{ state: "resolved", type: "exclude" }],
                type: "union"
            }))
        );
    }

    sort(condition: NoteSorter): NoteCollection {
        if (condition.type === "date") {
            return sortNotesByDate(this._notes, condition);
        }

        throw new Error("Unexpected note sorter.");
    }

    *[Symbol.iterator](): IterableIterator<AnyNote> {
        for (const note of this._notes) {
            yield note;
        }
    }
}
