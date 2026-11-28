import { NoteIo } from "../../../io/note-io.types";
import { NoteSrc } from "../../../orbiz-resolver.types";
import { IssueStore } from "../../../stores/issue-store";
import { LogStore } from "../../../stores/log-store";
import { NoteIndex } from "../../../stores/note-store.types";
import { handleAsyncQuery } from "../sub-query/handle-query";
import { readNote as subReadNote } from "../sub-query/read-note";

type Deps = {
    noteIo: NoteIo,
    noteIndex: NoteIndex,
    issueStore: IssueStore,
    logStore: LogStore,
}
export const readNote = ({ noteIo, noteIndex, issueStore, logStore }: Deps) => {
    return async (src: NoteSrc) => {
        const callback = async () => {
            return subReadNote(noteIo, noteIndex)(src);
        }

        return handleAsyncQuery({
            callback,
            issueStore,
            logStore,
            queryName: "readNote"
        });
    }
}