import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Listener } from "../../../../../_shared/types";
import { NoteInlinksIndex } from "../../../../../app/stores/note-store.types";
import { AnyNoteSemanticOutlinksKey, NoteCollection, NoteId } from "../../../../../domain/note";
import { useIndex } from "../../../../context/use-context";
import { useFindNotes } from "../query/use-get-notes";

// TODO: これ、前keyまとめて取得して購読した方が効率いいか？ outlinksも同様
export function useNoteSemanticInlinks(
    noteId: NoteId,
    linkKey: AnyNoteSemanticOutlinksKey,
): NoteCollection | undefined {
    const ids = useNoteIdList(noteId.value, linkKey);
    const findNotes = useFindNotes();
    const [notes, setNotes] = useState<NoteCollection | undefined>(undefined);

    useEffect(() => {
        setNotes(
            ids ? findNotes(ids) : undefined
        )
    }, [ids, findNotes]);

    return notes;
}

function useNoteIdList(id: string, linkKey: AnyNoteSemanticOutlinksKey) {
    const index: NoteInlinksIndex = useIndex().noteIndex;

    const subscribe = useCallback((cb: Listener) => {
        const un = index.onInlinksChanged(cb);

        return () => {
            un();
        };
    }, [index, id]);

    const getSnapshot = useCallback(
        () => index.getInlinks(id)[linkKey],
        [index, id]
    );

    return useSyncExternalStore(subscribe, getSnapshot);
}