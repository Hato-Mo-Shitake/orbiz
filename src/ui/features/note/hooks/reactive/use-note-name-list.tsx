import { useCallback, useSyncExternalStore } from "react";
import { Listener } from "../../../../../_shared/types";
import { NoteNameIndex } from "../../../../../app/stores/note-store.types";
import { NoteKind, NoteNameList } from "../../../../../domain/note";
import { useIndex } from "../../../../context/use-context";

export function useNoteNameList(
    kind: NoteKind,
): NoteNameList {
    const noteNameIndex: NoteNameIndex = useIndex().noteIndex;

    const subscribe = useCallback((cb: Listener) => {
        const un = noteNameIndex.onNameChanged(cb);

        return () => {
            un();
        };
    }, [noteNameIndex, kind]);

    const getSnapshot = useCallback(
        () => noteNameIndex.getNameList(kind),
        [noteNameIndex, kind]
    );

    return useSyncExternalStore(subscribe, getSnapshot);
}