import { AnyNote, NoteCollection, NoteIdList } from "../../../../../domain/note";
import { useOrbizResolver } from "../../../../context/use-context";

export function useGetNoteCollection() {
    const resolver = useOrbizResolver();

    return (ids: NoteIdList) => {
        const notes: AnyNote[] = [];
        for (const id of ids) {
            // TODO: ノートとラッシュ時、d-recordのmodifiedAtにトラッシュしたノートのIDが残存してエラーになるので一旦findにする。
            // const note = resolver.getNote(id);
            const note = resolver.findNote(id);

            if (note) notes.push(note);
        }
        return NoteCollection.from(notes);
    }
}