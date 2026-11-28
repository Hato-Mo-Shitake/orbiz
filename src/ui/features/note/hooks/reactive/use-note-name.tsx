import { useEffect, useState } from "react";
import { AnyNote, NoteName } from "../../../../../domain/note";
import { useOnNoteChanged } from "../command/use-note-subscriber";

export function useNoteName(
    note: AnyNote
) {
    const onNoteChanged = useOnNoteChanged();
    const [name, setName] = useState<NoteName | undefined>(note.name);

    useEffect(() => {
        const un = onNoteChanged((newNote, oldNote) => {
            if (
                newNote && newNote.equalsId(note)
                || (oldNote && oldNote.equalsId(note))
            ) {
                const newName = newNote?.name;
                const oldName = oldNote?.name;

                const isUnchanged = (oldName === newName)
                    || (oldName && newName && oldName.equals(newName));

                if (!isUnchanged) {
                    setName(newName);
                }
            }
        })
        return () => {
            un();
        }
    }, [onNoteChanged, note]);

    return name;
}