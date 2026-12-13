import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Listener } from "../../../../../_shared/types";
import { NoteListIndex, NoteListType } from "../../../../../app/stores/note-store.types";
import { NoteCollection } from "../../../../../domain/note";
import { useIndex } from "../../../../context/use-context";
import { useOnNoteChanged } from "../command/use-note-subscriber";
import { useFindNotes } from "../query/use-get-notes";

export function useNoteList(type: NoteListType) {
    const ids = useNoteIdList(type);
    const onNoteChanged = useOnNoteChanged();
    const findNotes = useFindNotes();
    const [notes, setNotes] = useState<NoteCollection | undefined>(undefined);

    useEffect(() => {
        setNotes(findNotes(ids));
        const un = onNoteChanged((newNote, oldNote) => {
            if (
                newNote && (ids.has(newNote.id))
                || (oldNote && (ids.has(oldNote.id)))
            ) {
                setNotes(findNotes(ids));
            }
        });

        return () => {
            un();
        }

    }, [ids, findNotes, onNoteChanged]);

    return notes;
}

function useNoteIdList(type: NoteListType) {
    const index: NoteListIndex = useIndex().noteIndex;

    const subscribe = useCallback((cb: Listener) => {
        const un1 = index.onNoteListAdded(cb);
        const un2 = index.onNoteListRemoved(cb);

        return () => {
            un1();
            un2();
        };
    }, [index, type]);

    const getSnapshot = useCallback(
        () => index.getNoteList(type),
        [index, type]
    );

    return useSyncExternalStore(subscribe, getSnapshot);
}