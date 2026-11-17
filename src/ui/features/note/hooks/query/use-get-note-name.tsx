import { useCallback } from "react";
import { NoteId, NoteIdList, NoteName, NoteNameList } from "../../../../../domain/note";
import { useIndex } from "../../../../context/use-context";

export function useFindNoteName(): (id: NoteId) => NoteName | undefined {
    const noteIndex = useIndex().noteIndex;

    return useCallback((id: NoteId) => {
        const name = noteIndex.findName(id.value);
        if (!name) return undefined;
        return NoteName.from(name);
    }, [noteIndex])
}


type GetNoteNames = (ids: NoteIdList) => NoteNameList;
export function useGetNoteNames(): GetNoteNames {
    const noteIndex = useIndex().noteIndex;

    return useCallback((ids: NoteIdList) => {
        const names: string[] = []
        for (const id of ids) {
            const name = noteIndex.getName(id.value);
            // if (!name) continue;
            names.push(name);
        }

        return NoteNameList.from(names);
    }, [noteIndex])
}

type NoteNamesWithId = { name: string, id: NoteId }
export function useGetNoteNamesWithId() {
    const noteIndex = useIndex().noteIndex;

    return useCallback((ids: NoteIdList) => {
        const namesWithId: NoteNamesWithId[] = []
        for (const id of ids) {
            const name = noteIndex.getName(id.value);

            namesWithId.push({
                name,
                id,
            });
        }

        return namesWithId;
    }, [noteIndex]);
}