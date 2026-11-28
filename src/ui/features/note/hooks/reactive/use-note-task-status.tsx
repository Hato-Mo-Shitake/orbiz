import { useEffect, useState } from "react";
import { AnyNote, AnyNoteDS, TaskStatus } from "../../../../../domain/note";
import { useOnNoteChanged } from "../command/use-note-subscriber";

function to(note: AnyNote | undefined) {
    return note && AnyNoteDS.hasTaskStatus(note)
        ? note.status : undefined;
}
export function useNoteTaskStatus(
    note: AnyNote
) {
    const onNoteChanged = useOnNoteChanged();
    const [status, setStatus] = useState<TaskStatus | undefined>(
        to(note)
    );

    useEffect(() => {
        const un = onNoteChanged((newNote, oldNote) => {
            if (
                newNote && newNote.equalsId(note)
                || (oldNote && oldNote.equalsId(note))
            ) {
                const newStatus = to(newNote);
                const oldStatus = to(oldNote);

                const isUnchanged = (oldStatus === newStatus)
                    || (oldStatus && newStatus && oldStatus.equals(newStatus));

                if (!isUnchanged) {
                    setStatus(newStatus);
                }
            }
        })
        return () => {
            un();
        }
    }, [onNoteChanged, note]);

    return status;
}