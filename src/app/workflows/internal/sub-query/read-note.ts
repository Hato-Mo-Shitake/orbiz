import { IssueError } from "../../../../_shared/error";
import { NoteId, NotePath } from "../../../../domain/note";
import { NoteIo } from "../../../io/note-io.types";
import { NotePathIndex } from "../../../stores/note-store.types";

export const readNote = (noteIo: NoteIo, NotePathIndex: NotePathIndex) => {
    return async (src: NoteId | NotePath) => {
        const path = (() => {
            if (src instanceof NotePath) {
                return src;
            }
            return NotePath.from(NotePathIndex.getPath(src.value));
        })();
        const note = await noteIo.get(path);
        if (note === undefined) {
            throw new IssueError({
                title: "SubQuery Error: readNote",
                layer: "app",
                location: "readNote()",
                message: `Not found note, path: ${path.value}`
            });
        }
        return note;
    }
}