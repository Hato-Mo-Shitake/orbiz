import { NoteId, NotePath } from "../../../../domain/note";
import { NoteIo } from "../../../io/note-io.types";
import { IssueStore } from "../../../stores/issue-store";
import { LogStore } from "../../../stores/log-store";
import { NotePathIndex } from "../../../stores/note-store.types";
import { handleAsyncQuery } from "../sub-query/handle-query";
import { readNote as subReadNote } from "../sub-query/read-note";

type Deps = {
    noteIo: NoteIo,
    notePathIndex: NotePathIndex,
    issueStore: IssueStore,
    logStore: LogStore,
}
export const readNote = ({ noteIo, notePathIndex, issueStore, logStore }: Deps) => {
    return async (src: NoteId | NotePath) => {
        const callback = async () => {
            return subReadNote(noteIo, notePathIndex)(src);
        }

        return handleAsyncQuery({
            callback,
            issueStore,
            logStore,
            queryName: "readNote"
        });
    }
}