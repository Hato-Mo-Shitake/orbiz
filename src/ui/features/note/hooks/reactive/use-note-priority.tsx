import { useEffect, useState } from "react";
import { AnyNote, AnyNoteDS, NotePriority } from "../../../../../domain/note";
import { useOnNoteChanged } from "../command/use-note-subscriber";

function to(note: AnyNote | undefined) {
    return note && AnyNoteDS.hasPriority(note)
        ? note.priority : undefined;
}
export function useNotePriority(
    note: AnyNote
) {
    const onNoteChanged = useOnNoteChanged();
    const [priority, setPriority] = useState<NotePriority | undefined>(
        to(note)
    );

    useEffect(() => {
        const un = onNoteChanged((newNote, oldNote) => {
            if (
                newNote && newNote.equalsId(note)
                || (oldNote && oldNote.equalsId(note))
            ) {
                const newPriority = to(newNote);
                const oldPriority = to(oldNote);

                const isUnchanged = (oldPriority === newPriority)
                    || (oldPriority && newPriority && oldPriority.equals(newPriority));

                if (!isUnchanged) {
                    setPriority(newPriority);
                }
            }
        })
        return () => {
            un();
        }
    }, [onNoteChanged, note]);

    return priority;
}