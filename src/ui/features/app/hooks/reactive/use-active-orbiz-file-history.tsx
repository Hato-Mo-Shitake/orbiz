import { useCallback, useSyncExternalStore } from "react";
import { Listener } from "../../../../../_shared/types";
import { useIndex } from "../../../../context/use-context";

export function useActiveOrbizFileHistory() {
    const historyIndex = useIndex().activeOrbizFileHistoryIndex;

    const subscribe = useCallback((cb: Listener) => {
        const un = historyIndex.subscribe(cb);

        return () => {
            un();
        };
    }, [historyIndex]);

    const getSnapshot = useCallback(
        () => historyIndex.get(),
        [historyIndex]
    );

    return useSyncExternalStore(subscribe, getSnapshot);
}