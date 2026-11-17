import { AnyNoteDS, NoteCollection, NoteId, NoteIdList } from "../../../../domain/note"
import { OrbizResolver } from "../../../orbiz-resolver.types"
import { IssueStore } from "../../../stores/issue-store"
import { LogStore } from "../../../stores/log-store"
import { NoteIndex } from "../../../stores/note-store.types"
import { SearchNoteByLinkNoteRequest } from "../../search-note.types"
import { getNotes } from "../sub-query/get-notes"
import { handleQuery } from "../sub-query/handle-query"

type Deps = {
    orbizResolver: OrbizResolver,
    noteIndex: NoteIndex,
    issueStore: IssueStore,
    logStore: LogStore,
}

// export function searchNoteByLinkNote(
//     request: SearchNoteByLinkNoteRequest<"note">,
//     deps: Deps,
// ): NoteCollection
// export function searchNoteByLinkNote(
//     request: SearchNoteByLinkNoteRequest<"name">,
//     deps: Deps
// ): NoteNameList
// export function searchNoteByLinkNote(
//     request: SearchNoteByLinkNoteRequest<"id">,
//     deps: Deps,
// ): NoteIdList
export function searchNoteByLinkNote(
    deps: Deps,
) {
    return (request: SearchNoteByLinkNoteRequest) => {
        const { orbizResolver, noteIndex, issueStore, logStore } = deps;

        const callback = () => {
            const { noteIds, inKeys, direction, type = "union" } = request;

            const getNeighbors = (id: NoteId): NoteIdList | undefined => {
                if (direction === "outlink") {


                    // const note = orbizResolver.findNote(id);
                    // if (!note) return undefined; // outlink方向は、ArchiveNote等を考慮してエラーは投げない。


                    const note = orbizResolver.getNote(id);


                    return AnyNoteDS.extractNoteSemanticOutlinks(note, inKeys);
                } else {
                    const inlinks = noteIndex.getInlinks(id.value);
                    let result = NoteIdList.empty();
                    for (const key of inKeys) {
                        const inlinkIds = inlinks[key];
                        if (inlinkIds) result = result.add(inlinkIds);
                    }
                    return result;
                }
            }

            let resultIds = NoteIdList.empty();
            let isFirstTag = true;
            for (const id of noteIds instanceof NoteIdList ? noteIds : [noteIds]) {
                const targetIds = getNeighbors(id);

                if (type === "union") {
                    if (targetIds) {
                        resultIds = resultIds.add(targetIds);
                    }
                    continue;
                }

                if (!targetIds || targetIds.isEmpty()) {
                    resultIds = NoteIdList.empty();
                    isFirstTag = false;
                    break;
                }

                if (isFirstTag) {
                    resultIds = targetIds;
                    isFirstTag = false;
                    continue;
                }

                resultIds = resultIds.intersect(targetIds);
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
            // }
        }

        return handleQuery({
            callback,
            issueStore,
            logStore,
            queryName: "searchNoteByLinkNote",
        });
    }
}