import { useCallback, useSyncExternalStore } from "react";
import { Listener } from "../../../../../_shared/types";
import { NoteTagList } from "../../../../../domain/note";
import { useIndex } from "../../../../context/use-context";

export function useAllNoteTagList(): NoteTagList {
    const noteTagIndex = useIndex().noteIndex;

    const subscribe = useCallback((cb: Listener) => {
        const un1 = noteTagIndex.onTagAdded(cb);
        const un2 = noteTagIndex.onTagRemoved(cb);

        return () => {
            un1();
            un2();
        };
    }, [noteTagIndex]);

    const getSnapshot = useCallback(
        () => noteTagIndex.getTagList(),
        [noteTagIndex]
    );

    return useSyncExternalStore(subscribe, getSnapshot);
}