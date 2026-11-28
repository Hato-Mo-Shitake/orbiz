import { useEffect, useState } from "react";
import { AnyNote, AnyNoteDS, NoteWeight } from "../../../../../domain/note";
import { useOnNoteChanged } from "../command/use-note-subscriber";

function to(note: AnyNote | undefined) {
    return note && AnyNoteDS.hasWeight(note)
        ? note.weight : undefined;
}
export function useNoteWeight(
    note: AnyNote
) {
    const onNoteChanged = useOnNoteChanged();
    const [weight, setWeight] = useState<NoteWeight | undefined>(
        to(note)
    );

    useEffect(() => {
        const un = onNoteChanged((newNote, oldNote) => {
            if (
                newNote && newNote.equalsId(note)
                || (oldNote && oldNote.equalsId(note))
            ) {
                const newWeight = to(newNote);
                const oldWeight = to(oldNote);

                const isUnchanged = (oldWeight === newWeight)
                    || (oldWeight && newWeight && oldWeight.equals(newWeight));

                if (!isUnchanged) {
                    setWeight(newWeight);
                }
            }
        })
        return () => {
            un();
        }
    }, [onNoteChanged, note]);

    return weight;
}