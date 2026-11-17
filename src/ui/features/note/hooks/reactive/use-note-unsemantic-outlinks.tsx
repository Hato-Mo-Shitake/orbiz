import { useEffect, useRef, useState } from "react";
import { NoteUnsemanticOutlinksIndex } from "../../../../../app/stores/note-store.types";
import { AnyNote, NoteCollection, NoteId, NoteIdList } from "../../../../../domain/note";
import { useIndex, useQuery } from "../../../../context/use-context";
import { useOnNoteChanged } from "../command/use-note-subscriber";

function toUnsemanticOutlinks(noteId: NoteId | undefined, index: NoteUnsemanticOutlinksIndex) {
    return noteId ? index.getUnsemanticOutlinks(noteId.value) : undefined;
}
function toCollection(ids: NoteIdList | undefined, getNotes: (ids: NoteIdList) => AnyNote[]) {
    const notes = ids ? getNotes(ids) : undefined;
    return notes ? NoteCollection.from(notes) : undefined;
}
export function useNoteUnsemanticOutlinks(
    noteId: NoteId
): NoteCollection | undefined {
    const onNoteChanged = useOnNoteChanged();
    const index = useIndex().noteIndex;
    const query = useQuery();
    const getNotes = (ids: NoteIdList) => query.getNotes(ids);

    const [notes, setNotes] = useState<NoteCollection | undefined>(
        toCollection(
            toUnsemanticOutlinks(noteId, index),
            getNotes
        )
    );
    const notesRef = useRef<NoteCollection | undefined>(undefined);

    const updateNotes = (next: NoteCollection | undefined) => {
        notesRef.current = next;
        setNotes(next);
    };

    useEffect(() => {
        const un = onNoteChanged((newNote, oldNote) => {
            if (
                newNote && newNote.id.equals(noteId)
                || (oldNote && oldNote.id.equals(noteId))
            ) {
                const newLinks = toUnsemanticOutlinks(newNote?.id, index);
                const oldLinks = toUnsemanticOutlinks(oldNote?.id, index);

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
                        toUnsemanticOutlinks(newNote?.id, index),
                        getNotes
                    )
                );
            }
        });
        return () => {
            un();
        }
    }, [noteId, index, query]);

    return notes;
}
