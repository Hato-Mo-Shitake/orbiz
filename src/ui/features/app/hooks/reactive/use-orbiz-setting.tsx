import { useCallback, useSyncExternalStore } from "react";
import { Listener } from "../../../../../_shared/types";
import { OrbizSetting } from "../../../../../app/stores/orbiz-setting-store.types";
import { useIndex } from "../../../../context/use-context";

export const useOrbizSetting = (): OrbizSetting => {
    const index = useIndex().orbizSettingIndex;

    const subscribe = useCallback(
        (cb: Listener) => index.onChange(cb),
        [index],
    );
    const getSnapshot = useCallback(
        () => index.get(),
        [index],
    );

    return useSyncExternalStore(subscribe, getSnapshot);
}