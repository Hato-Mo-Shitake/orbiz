import { useIndex } from "../../../../context/use-context";

export function useGetLatestActiveNoteId() {
    const { activeOrbizFileHistoryIndex } = useIndex();
    return () => {
        return activeOrbizFileHistoryIndex.getLatest("note");
        // const notePath = latestActiveOrbizFileIndex.getPath("note");
        // if (!notePath) return undefined;
        // return NoteId.from(noteIndex.getIdByPath(notePath.value));
    }
}