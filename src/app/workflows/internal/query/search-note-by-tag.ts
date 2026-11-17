import { NoteCollection, NoteIdList } from "../../../../domain/note";
import { OrbizResolver } from "../../../orbiz-resolver.types";
import { IssueStore } from "../../../stores/issue-store";
import { LogStore } from "../../../stores/log-store";
import { NoteIndex } from "../../../stores/note-store.types";
import { SearchNoteByTagRequest } from "../../search-note.types";
import { getNotes } from "../sub-query/get-notes";
import { handleQuery } from "../sub-query/handle-query";

type Deps = {
    orbizResolver: OrbizResolver,
    noteIndex: NoteIndex;
    issueStore: IssueStore,
    logStore: LogStore,
};


export function searchNoteByTag(
    deps: Deps,
) {
    return (request: SearchNoteByTagRequest) => {
        const { orbizResolver, noteIndex, issueStore, logStore } = deps;

        const callback = () => {
            const { tags, type = "union" } = request;

            let resultIds = NoteIdList.empty();
            let isFirstTag = true;

            for (const tag of tags) {
                const ids = noteIndex.getIdsByTag(tag.value);

                if (type === "union") {
                    if (ids) {
                        resultIds = resultIds.add(ids);
                    }
                    continue;
                }

                if (!ids || ids.isEmpty()) {
                    resultIds = NoteIdList.empty();
                    isFirstTag = false;
                    break;
                }

                if (isFirstTag) {
                    resultIds = ids;
                    isFirstTag = false;
                    continue;
                }

                resultIds = resultIds.intersect(ids);
            }

            return NoteCollection.from(
                getNotes(orbizResolver, noteIndex)(resultIds)
            );

            // switch (dataType) {
            //     case "id":
            //         return resultIds;
            //     case "name": {
            //         let namesResult = NoteNameList.empty();
            //         for (const id of resultIds) {
            //             namesResult = namesResult.add(
            //                 NoteName.from(noteIndex.getName(id.value)),
            //             );
            //         }
            //         return namesResult;
            //     }
            //     case "note":
            //         return NoteCollection.from(
            //             resultIds.value.map(id => orbizResolver.getNote(NoteId.from(id))),
            //         );
        }

        return handleQuery({
            callback,
            issueStore,
            logStore,
            queryName: "searchNoteByTag",
        });
    }
}