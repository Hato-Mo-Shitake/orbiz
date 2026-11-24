import { IssueError } from "../../../../_shared/error"
import { PlainDateList } from "../../../../_shared/plain-date-list.vo"
import { DRecordDS, DRecordNoteIdsKey, DRecordNoteIdsRecord } from "../../../../domain/note-sub/d-record"
import { OrbizResolver } from "../../../orbiz-resolver.types"
import { IssueStore } from "../../../stores/issue-store"
import { LogStore } from "../../../stores/log-store"
import { handleQuery } from "../sub-query/handle-query"

type Deps = {
    orbizResolver: OrbizResolver,
    issueStore: IssueStore,
    logStore: LogStore,
}

export function aggregateDRecords(
    deps: Deps,
    maxLength = 183 // おおよそ半年
) {
    return (request: {
        dateList: PlainDateList,
        keys?: DRecordNoteIdsKey[],
    }): Partial<DRecordNoteIdsRecord> => {
        const { orbizResolver, issueStore, logStore } = deps;

        const callback = () => {
            const { dateList, keys } = request;
            if (dateList.length > maxLength) {
                throw new IssueError({
                    title: "Over date list length",
                    message: `Over date list length: ${dateList.length}`,
                    location: "query: aggregateDRecords",
                    layer: "app",
                });
            }

            const dList = orbizResolver.getDRecords(dateList);
            console.error(dList);
            const noteIds = DRecordDS.aggregateNoteIds(dList, keys);

            return noteIds;
        }

        return handleQuery(({
            callback,
            issueStore,
            logStore,
            queryName: "aggregateDRecords"
        }));
    }
}