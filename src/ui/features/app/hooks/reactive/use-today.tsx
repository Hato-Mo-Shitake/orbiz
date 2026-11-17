import { useCallback, useSyncExternalStore } from "react";
import { Listener } from "../../../../../_shared/types";
import { useIndex } from "../../../../context/use-context";

export function useToday() {
    const index = useIndex().todayIndex;

    const subscribe = useCallback(
        (cb: Listener) => index.subscribe(cb),
        [index],
    );
    const getSnapshot = useCallback(
        () => index.get(),
        [index],
    );

    return useSyncExternalStore(subscribe, getSnapshot);
}