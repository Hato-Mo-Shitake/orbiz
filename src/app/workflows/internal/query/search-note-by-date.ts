import { NoteCollection, NoteIdList } from "../../../../domain/note";
import { dRecordNoteIdsKeys } from "../../../../domain/note-sub/d-record";
import { OrbizResolver } from "../../../orbiz-resolver.types";
import { IssueStore } from "../../../stores/issue-store";
import { LogStore } from "../../../stores/log-store";
import { NoteIdIndex } from "../../../stores/note-store.types";
import { SearchNoteByDateRequest } from "../../search-note.types";
import { getNotes } from "../sub-query/get-notes";
import { handleQuery } from "../sub-query/handle-query";

type Deps = {
    orbizResolver: OrbizResolver,
    noteIdIndex: NoteIdIndex,
    issueStore: IssueStore,
    logStore: LogStore,
};

export function searchNoteByDate(
    deps: Deps,
) {
    return (request: SearchNoteByDateRequest) => {
        const { orbizResolver, noteIdIndex, issueStore, logStore } = deps;

        const callback = () => {
            const { dates, inKeys } = request;

            const noteIdList = (() => {
                let resultNoteIdList = NoteIdList.empty();
                for (const d of dates) {
                    const dRecord = orbizResolver.findDRecord(d);
                    if (!dRecord) continue;

                    for (const key of inKeys ?? dRecordNoteIdsKeys) {
                        const noteIds = dRecord.getNoteIds(key);
                        if (!noteIds) continue;
                        resultNoteIdList = resultNoteIdList.add(noteIds);
                    }
                }
                return resultNoteIdList;
            })();

            const notes = getNotes(orbizResolver, noteIdIndex)(noteIdList);
            return NoteCollection.from(notes);
        }

        return handleQuery({
            callback,
            issueStore,
            logStore,
            queryName: "searchNoteByDate"
        });
    }
}
