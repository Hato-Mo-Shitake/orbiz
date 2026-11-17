import { useEffect, useState } from "react";
import { DateTime } from "../../../../../_shared/date-time.vo";
import { AnyNote, AnyNoteDS } from "../../../../../domain/note";
import { useOnNoteChanged } from "../command/use-note-subscriber";


function useNoteDateAttr(
    note: AnyNote,
    toDateTime: (note: AnyNote | undefined) => DateTime | null | undefined
) {
    const onNoteChanged = useOnNoteChanged();
    const iniDate = toDateTime(note);
    const [at, setAt] = useState(iniDate);

    useEffect(() => {
        const unsubscribe = onNoteChanged((newNote, oldNote) => {
            if (
                newNote && newNote.equalsId(note)
                || (oldNote && oldNote.equalsId(note))
            ) {
                const oldAt = toDateTime(oldNote);
                const newAt = toDateTime(newNote);

                const isUnchanged = (oldAt === newAt)
                    || (oldAt && newAt && oldAt.equals(newAt));

                if (!isUnchanged) {
                    setAt(newAt);
                }
            }
        });

        return unsubscribe;
    }, [note, onNoteChanged]);

    return at;
}

export function useNoteEntryModifiedAt(
    note: AnyNote
) {
    return useNoteDateAttr(note, (note) => {
        return note
            ? note.entryModifiedAt
            : undefined;
    });
}
export function useNoteStartedAt(
    note: AnyNote
) {
    return useNoteDateAttr(note, (note) => {
        return note && AnyNoteDS.hasStartedAt(note)
            ? note.startedAt
            : undefined;
    });
}
export function useNoteDueAt(
    note: AnyNote
) {
    return useNoteDateAttr(note, (note) => {
        return note && AnyNoteDS.hasDueAt(note)
            ? note.dueAt
            : undefined;
    });
}
export function useNoteResolvedAt(
    note: AnyNote
) {
    return useNoteDateAttr(note, (note) => {
        return note && AnyNoteDS.hasResolvedAt(note)
            ? note.resolvedAt
            : undefined;
    });
}

