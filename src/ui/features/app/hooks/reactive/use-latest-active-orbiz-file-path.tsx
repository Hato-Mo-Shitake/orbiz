import { useCallback, useSyncExternalStore } from "react";
import { Listener } from "../../../../../_shared/types";
import { useIndex } from "../../../../context/use-context";

export function useLatestActiveOrbizFilePath() {
    const index = useIndex().latestActiveOrbizFileIndex;

    const subscribe = useCallback(
        (cb: Listener) => index.subscribe(cb),
        [index],
    );
    const getSnapshot = useCallback(
        () => index.getPath(),
        [index],
    );

    return useSyncExternalStore(subscribe, getSnapshot);
}