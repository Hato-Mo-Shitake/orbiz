import { useCallback } from "react";
import { NoteId, NoteIdList, NotePath } from "../../../../../domain/note";
import { useIndex } from "../../../../context/use-context";

export function useFindNotePath(): (id: NoteId) => NotePath | undefined {
    const noteIndex = useIndex().noteIndex;

    return useCallback((id: NoteId) => {
        const path = noteIndex.findPath(id.value);
        if (!path) return undefined;
        return NotePath.tryFrom(path);
    }, [noteIndex])
}

type GetPaths = (ids: NoteIdList) => NotePath[];
export function useFindNotePaths(): GetPaths {
    const noteIndex = useIndex().noteIndex;

    return useCallback((ids: NoteIdList) => {
        const paths: NotePath[] = []
        for (const id of ids) {
            const path = noteIndex.findPath(id.value);
            if (!path) continue;
            paths.push(NotePath.from(path));
        }

        return paths;
    }, [noteIndex])
}