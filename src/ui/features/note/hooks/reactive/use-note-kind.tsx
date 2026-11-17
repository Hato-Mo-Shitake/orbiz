import { useEffect, useState } from "react";
import { AnyNote, NoteKind } from "../../../../../domain/note";
import { useOnNoteChanged } from "../command/use-note-subscriber";

export function useNoteKind(
    note: AnyNote,
): NoteKind | undefined {
    const onNoteChanged = useOnNoteChanged();
    const [kind, setKind] = useState<NoteKind | undefined>(note.kind);

    useEffect(() => {
        const un = onNoteChanged((newNote, oldNote) => {
            if (
                newNote && newNote.equalsId(note)
                || (oldNote && oldNote.equalsId(note))
            ) {
                if (newNote?.kind !== oldNote?.kind) {
                    setKind(newNote?.kind);
                }
            }
        })
        return () => {
            un();
        }
    }, [onNoteChanged]);

    return kind;
}