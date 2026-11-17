import { useCallback } from "react";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { NoteCollection, NoteIdList, NoteNameList } from "../../../../../domain/note";
import { useQuery } from "../../../../context/use-context";

export function useGetNotes() {
    const query = useQuery();
    return useCallback(
        (src: NoteIdList | NoteNameList) => {
            try {
                return NoteCollection.from(query.getNotes(src));
            } catch (e) {
                UiUtilsFacades.notice(e instanceof Error ? e.message : "unknown query error");
                return undefined;
            }
        },
        [query]
    )
}

export function useFindNotes() {
    const query = useQuery();
    return useCallback(
        (src: NoteIdList | NoteNameList) => {
            try {
                return NoteCollection.from(query.findNotes(src));
            } catch (e) {
                UiUtilsFacades.notice(e instanceof Error ? e.message : "unknown query error");
                return undefined;
            }
        },
        [query]
    )
}