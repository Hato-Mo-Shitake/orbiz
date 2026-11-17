import { useEffect, useRef, useState } from "react";
import { AnyNote, AnyNoteDS, AnyNoteSemanticOutlinksKey, NoteCollection, NoteIdList } from "../../../../../domain/note";
import { useQuery } from "../../../../context/use-context";
import { useOnNoteChanged } from "../command/use-note-subscriber";

function toOutlinks(note: AnyNote | undefined, linkKey: AnyNoteSemanticOutlinksKey) {
    return note ? AnyNoteDS.extractNoteSemanticOutlinks(note, linkKey) : undefined;
}
function toCollection(ids: NoteIdList | undefined, getNotes: (ids: NoteIdList) => AnyNote[]) {
    const notes = ids ? getNotes(ids) : undefined;
    return notes ? NoteCollection.from(notes) : undefined;
}
export function useNoteSemanticOutlinks(
    note: AnyNote,
    linkKey: AnyNoteSemanticOutlinksKey,
): NoteCollection | undefined {
    const onNoteChanged = useOnNoteChanged();
    const query = useQuery();
    const getNotes = (ids: NoteIdList) => query.getNotes(ids);

    const [notes, setNotes] = useState<NoteCollection | undefined>(
        toCollection(
            toOutlinks(note, linkKey),
            getNotes
        )
    );
    const notesRef = useRef<NoteCollection | undefined>(notes);

    const updateNotes = (next: NoteCollection | undefined) => {
        notesRef.current = next;
        setNotes(next);
    };

    useEffect(() => {
        const un = onNoteChanged((newNote, oldNote) => {
            if (
                newNote && newNote.equalsId(note)
                || (oldNote && oldNote.equalsId(note))
            ) {
                const newLinks = toOutlinks(newNote, linkKey);
                const oldLinks = toOutlinks(oldNote, linkKey);

                const isUnchanged = (newLinks === oldLinks)
                    || (newLinks && oldLinks && newLinks.equals(oldLinks));

                if (!isUnchanged) {
                    updateNotes(toCollection(newLinks, getNotes));
                }
            } else if (
                newNote && notesRef.current?.ids.has(newNote.id)
                || (oldNote && notesRef.current?.ids.has(oldNote.id))
            ) {
                updateNotes(
                    toCollection(
                        toOutlinks(newNote, linkKey),
                        getNotes
                    )
                );
            }
        });
        return () => {
            un();
        }
    }, [note, linkKey, query]);

    return notes;
}
