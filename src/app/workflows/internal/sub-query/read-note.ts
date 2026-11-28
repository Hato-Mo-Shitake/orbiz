import { IssueError } from "../../../../_shared/error";
import { NoteName, NotePath } from "../../../../domain/note";
import { NoteIo } from "../../../io/note-io.types";
import { NoteSrc } from "../../../orbiz-resolver.types";
import { NoteIndex } from "../../../stores/note-store.types";

export const readNote = (noteIo: NoteIo, NoteIndex: NoteIndex) => {
    return async (src: NoteSrc) => {
        const path = (() => {
            if (src instanceof NotePath) {
                return src;
            }
            if (src instanceof NoteName) {
                const id = NoteIndex.getIdByName(src.value);
                return NotePath.from(NoteIndex.getPath(id));
            }
            return NotePath.from(NoteIndex.getPath(src.value));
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