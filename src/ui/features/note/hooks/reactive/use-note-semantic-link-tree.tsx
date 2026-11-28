import { useEffect, useRef, useState } from "react";
import { AnyNoteSemanticOutlinksKey, NoteId, NoteTreeCollection } from "../../../../../domain/note";
import { useOnNoteChanged } from "../command/use-note-subscriber";
import { useSearchNoteByRootNote } from "../query/use-search-note";

export function useNoteSemanticLinkTree(
    rootNoteId: NoteId,
    linkKey: AnyNoteSemanticOutlinksKey,
    direction: "outlink" | "inlink" = "inlink",
): NoteTreeCollection | undefined {
    const onNoteChanged = useOnNoteChanged();
    const search = useSearchNoteByRootNote();

    const [notes, setNotes] = useState<NoteTreeCollection | undefined>(undefined);

    const notesRef = useRef<NoteTreeCollection | undefined>(notes);

    const updateNotes = (next: NoteTreeCollection | undefined) => {
        notesRef.current = next;
        setNotes(next);
    };

    useEffect(() => {
        setNotes(search({
            rootNoteId,
            key: linkKey,
            depth: "infinity",
            direction,
        }));
        const un = onNoteChanged((newNote, oldNote) => {
            if (
                newNote && (notesRef.current?.ids.has(newNote.id))
                || (oldNote && (notesRef.current?.ids.has(oldNote.id)))
            ) {
                updateNotes(
                    search({
                        rootNoteId,
                        key: linkKey,
                        depth: "infinity",
                        direction,
                    })
                )
            }
        });

        return () => {
            un();
        }
    }, [rootNoteId, linkKey, direction, search]);

    return notes;
} 