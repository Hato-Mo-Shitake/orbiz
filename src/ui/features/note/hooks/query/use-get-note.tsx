import { useCallback } from "react";
import { NoteSrc } from "../../../../../app/orbiz-resolver.types";
import { useOrbizResolver } from "../../../../context/use-context";

export function useFindNote() {
    const resolver = useOrbizResolver();

    return useCallback((src: NoteSrc | undefined) => {
        return src ? resolver.findNote(src) : undefined;
    }, [resolver])
}