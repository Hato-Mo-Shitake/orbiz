import { useCallback } from "react";
import { PlainDateList } from "../../../../../_shared/plain-date-list.vo";
import { DRecordNoteIdsKey } from "../../../../../domain/note-sub/d-record";
import { useQuery } from "../../../../context/use-context";

export function useAggregateDRecords() {
    const query = useQuery();
    return useCallback((request: {
        dateList: PlainDateList,
        keys?: DRecordNoteIdsKey[],
    }) => {
        return query.aggregateDRecords(request);
    }, [query]);
}