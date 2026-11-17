import { useCallback } from "react";
import { NoteId, NoteIdList, NoteName, NoteNameList } from "../../../../../domain/note";
import { useIndex } from "../../../../context/use-context";

type Mapper = (name: NoteName) => NoteId | undefined;
export function useFindNoteIdByName(): Mapper {
    const noteIndex = useIndex().noteIndex;

    return useCallback((name: NoteName) => {
        const id = noteIndex.findIdByName(name.value);
        if (!id) return undefined;
        return NoteId.from(id);
    }, [noteIndex])
}

export function useFindNoteIdsByName(): (names: NoteNameList) => NoteIdList {
    const noteIndex = useIndex().noteIndex;

    return useCallback((names: NoteNameList) => {
        const ids: string[] = [];
        for (const name of names) {
            const id = noteIndex.findIdByName(name.value);
            if (id === undefined) continue;
            ids.push(id);
        }
        return NoteIdList.fromStringArray(ids);
    }, [noteIndex])
}

export function useGetNoteIdsByName(params?: { isStrict: boolean }): (names: NoteNameList) => NoteIdList {
    const noteIndex = useIndex().noteIndex;

    return useCallback((names: NoteNameList) => {
        const ids: string[] = [];
        for (const name of names) {
            const id = noteIndex.getIdByName(name.value);
            ids.push(id);
        }
        return NoteIdList.fromStringArray(ids);
    }, [noteIndex])
}