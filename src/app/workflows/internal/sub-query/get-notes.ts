import { AnyNote, NoteId, NoteIdList, NoteNameList } from "../../../../domain/note";
import { OrbizResolver } from "../../../orbiz-resolver.types";
import { NoteIdIndex } from "../../../stores/note-store.types";

export const getNotes = (resolver: OrbizResolver, noteIdIndex: NoteIdIndex) => {
    return (src: NoteIdList | NoteNameList) => {
        const notes: AnyNote[] = [];
        if (src instanceof NoteIdList) {
            for (const id of src) {
                const note = resolver.getNote(id);
                notes.push(note);
            }
        } else {
            for (const name of src) {
                const id = noteIdIndex.getIdByName(name.value);
                const note = resolver.getNote(NoteId.from(id));
                notes.push(note);
            }
        }

        return notes;
    }
}

export const findNotes = (resolver: OrbizResolver, noteIdIndex: NoteIdIndex) => {
    return (src: NoteIdList | NoteNameList) => {
        const notes: AnyNote[] = [];
        if (src instanceof NoteIdList) {
            for (const id of src) {
                const note = resolver.findNote(id);
                if (!note) continue;
                notes.push(note);
            }
        } else {
            for (const name of src) {
                const id = noteIdIndex.getIdByName(name.value);
                const note = resolver.findNote(NoteId.from(id));
                if (!note) continue;
                notes.push(note);
            }
        }

        return notes;
    }
}