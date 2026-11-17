import { useEffect, useRef, useState } from "react";
import { NoteInlinksIndex } from "../../../../../app/stores/note-store.types";
import { AnyNote, AnyNoteSemanticOutlinksKey, NoteCollection, NoteId, NoteIdList } from "../../../../../domain/note";
import { useIndex, useQuery } from "../../../../context/use-context";
import { useOnNoteChanged } from "../command/use-note-subscriber";

function toInlinks(noteId: NoteId | undefined, linkKey: AnyNoteSemanticOutlinksKey, noteInlinksIndex: NoteInlinksIndex) {
    return noteId ? noteInlinksIndex.getInlinks(noteId.value)[linkKey] : undefined;
}
function toCollection(ids: NoteIdList | undefined, getNotes: (ids: NoteIdList) => AnyNote[]) {
    const notes = ids ? getNotes(ids) : undefined;
    return notes ? NoteCollection.from(notes) : undefined;
}
export function useNoteSemanticInlinks(
    noteId: NoteId,
    linkKey: AnyNoteSemanticOutlinksKey,
): NoteCollection | undefined {
    const onNoteChanged = useOnNoteChanged();
    const noteInlinksIndex = useIndex().noteIndex;
    const query = useQuery();
    const getNotes = (ids: NoteIdList) => query.getNotes(ids);

    const [notes, setNotes] = useState<NoteCollection | undefined>(
        toCollection(
            toInlinks(noteId, linkKey, noteInlinksIndex),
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
                const newLinks = toInlinks(newNote?.id, linkKey, noteInlinksIndex);
                const oldLinks = toInlinks(oldNote?.id, linkKey, noteInlinksIndex);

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
                        toInlinks(newNote?.id, linkKey, noteInlinksIndex),
                        getNotes
                    )
                );
            }
        });
        return () => {
            un();
        }
    }, [noteId, linkKey, noteInlinksIndex, query]);

    return notes;
}
