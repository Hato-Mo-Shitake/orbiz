import { NoteId } from "../../../../../domain/note";
import { useIndex } from "../../../../context/use-context";

export function useGetLatestActiveNoteId() {
    const { noteIndex, latestActiveOrbizFileIndex } = useIndex();
    return () => {
        const notePath = latestActiveOrbizFileIndex.getPath("note");
        if (!notePath) return undefined;
        return NoteId.from(noteIndex.getIdByPath(notePath.value));
    }
}