import { useCallback } from "react";
import { NoteId } from "../../../../../domain/note";
import { useIndex } from "../../../../context/use-context";

export const useGetNoteSemanticInlinks = () => {
    const noteIndex = useIndex().noteIndex;

    return useCallback((id: NoteId) => {
        return noteIndex.findInlinks(id.value);
    }, [noteIndex]);
}