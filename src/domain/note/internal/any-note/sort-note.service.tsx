import { AnyNote, NoteByDateSorter } from "./any-note.types";
import { extractNoteDate } from "./extract-note-field.service";
import { NoteCollection } from "./note-collection";

export function sortNotesByDate(
    notes: AnyNote[],
    sorter: NoteByDateSorter
): NoteCollection {
    const { dateKey, order } = sorter;

    const sorted = notes.sort((a, b) => {
        const aDate = extractNoteDate(a, dateKey);
        const bDate = extractNoteDate(b, dateKey);

        // undefined は常に最後
        if (aDate === undefined || aDate === null) return 1;
        if (bDate === undefined || bDate === null) return -1;

        const diff = aDate.toTimestamp() - bDate.toTimestamp();

        return order === "asc" ? diff : -diff;
    });

    return NoteCollection.from(sorted);
}