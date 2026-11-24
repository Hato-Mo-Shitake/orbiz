import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Listener } from "../../../../../_shared/types";
import { NoteUnsemanticOutlinksIndex } from "../../../../../app/stores/note-store.types";
import { NoteCollection, NoteId } from "../../../../../domain/note";
import { useIndex } from "../../../../context/use-context";
import { useFindNotes } from "../query/use-get-notes";

export function useNoteUnsemanticOutlinks(
    noteId: NoteId
): NoteCollection | undefined {
    const ids = useNoteIdList(noteId.value);
    const findNotes = useFindNotes();
    const [notes, setNotes] = useState<NoteCollection | undefined>(undefined);

    useEffect(() => {
        setNotes(
            ids ? findNotes(ids) : undefined
        )
    }, [ids, findNotes]);

    return notes;
}

function useNoteIdList(id: string) {
    const index: NoteUnsemanticOutlinksIndex = useIndex().noteIndex;

    const subscribe = useCallback((cb: Listener) => {
        const un = index.onUnsemanticOutlinksChanged(cb);

        return () => {
            un();
        };
    }, [index, id]);

    const getSnapshot = useCallback(
        () => index.getUnsemanticOutlinks(id),
        [index, id]
    );

    return useSyncExternalStore(subscribe, getSnapshot);
}
