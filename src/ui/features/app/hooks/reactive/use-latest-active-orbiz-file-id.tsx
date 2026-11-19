import { useCallback, useSyncExternalStore } from "react";
import { Listener } from "../../../../../_shared/types";
import { useIndex } from "../../../../context/use-context";

export function useLatestActiveOrbizFileId() {
    const index = useIndex().activeOrbizFileHistoryIndex;

    const subscribe = useCallback(
        (cb: Listener) => index.subscribe(cb),
        [index],
    );
    const getSnapshot = useCallback(
        () => index.getLatest(),
        [index],
    );

    return useSyncExternalStore(subscribe, getSnapshot);
}