import { NoteCollection, NoteNameList } from "../../../../domain/note";
import { OrbizResolver } from "../../../orbiz-resolver.types";
import { IssueStore } from "../../../stores/issue-store";
import { LogStore } from "../../../stores/log-store";
import { NoteIndex } from "../../../stores/note-store.types";
import { SearchNoteByKindRequest } from "../../search-note.types";
import { getNotes } from "../sub-query/get-notes";
import { handleQuery } from "../sub-query/handle-query";

type Deps = {
    orbizResolver: OrbizResolver,
    noteIndex: NoteIndex,
    issueStore: IssueStore,
    logStore: LogStore
}

export function searchNoteByKind(
    deps: Deps,
) {
    return (request: SearchNoteByKindRequest) => {
        const { orbizResolver, noteIndex, issueStore, logStore } = deps;

        const callback = () => {
            const { inKinds } = request;

            let nameList = NoteNameList.empty();
            for (const kind of inKinds) {
                nameList = nameList.add(
                    noteIndex.getNameList(kind)
                );
            }

            return NoteCollection.from(
                getNotes(orbizResolver, noteIndex)(nameList)
            );
        }

        return handleQuery({
            callback,
            issueStore,
            logStore,
            queryName: "searchNoteByKind"
        })
    }
}