import { useCallback, useSyncExternalStore } from "react";
import { Listener } from "../../../../../_shared/types";
import { NotePathIndex } from "../../../../../app/stores/note-store.types";
import { useIndex } from "../../../../context/use-context";

export function useNotePathString(id: string): string | undefined {
    const notePathIndex: NotePathIndex = useIndex().noteIndex;

    const subscribe = useCallback((cb: Listener) => {
        const un = notePathIndex.onPathChanged(cb);

        return () => {
            un();
        };
    }, [notePathIndex, id]);

    const getSnapshot = useCallback(
        () => notePathIndex.findPath(id),
        [notePathIndex, id]
    );

    return useSyncExternalStore(subscribe, getSnapshot);
}