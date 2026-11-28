import { useEffect, useState } from "react";
import { AnyNote, NoteTagList } from "../../../../../domain/note";
import { useOnNoteChanged } from "../command/use-note-subscriber";

export function useNoteTags(
    note: AnyNote
) {
    const onNoteChanged = useOnNoteChanged();
    const [tags, setTags] = useState<NoteTagList | undefined>(note.tags);

    useEffect(() => {
        const un = onNoteChanged((newNote, oldNote) => {
            if (
                newNote && newNote.equalsId(note)
                || (oldNote && oldNote.equalsId(note))
            ) {
                const newTags = newNote?.tags;
                const oldTags = oldNote?.tags;

                const isUnchanged = (oldTags === newTags)
                    || (oldTags && newTags && oldTags.equals(newTags));

                if (!isUnchanged) {
                    setTags(newTags);
                }
            }
        })
        return () => {
            un();
        }
    }, [onNoteChanged, note]);

    return tags;
}