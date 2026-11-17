import { useCallback } from "react";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { SearchNoteByDateRequest, SearchNoteByKindRequest, SearchNoteByLinkNoteRequest, SearchNoteByRootNoteRequest, SearchNoteByTagRequest } from "../../../../../app/workflows/search-note.types";
import { useQuery } from "../../../../context/use-context";

export function useSearchNoteByTag() {
    const query = useQuery();
    return useCallback(
        (request: SearchNoteByTagRequest) => {
            try {
                return query.searchNoteByTag(request);
            } catch (e) {
                UiUtilsFacades.notice(e instanceof Error ? e.message : "unknown query error");
                return undefined;
            }
        },
        [query]
    )
}

export function useSearchNoteByKind() {
    const query = useQuery();
    return useCallback(
        (request: SearchNoteByKindRequest) => {
            try {
                return query.searchNoteByKind(request);
            } catch (e) {
                UiUtilsFacades.notice(e instanceof Error ? e.message : "unknown query error");
                return undefined;
            }
        },
        [query]
    )
}

export function useSearchNoteByDate() {
    const query = useQuery();
    return useCallback(
        (request: SearchNoteByDateRequest) => {
            try {
                return query.searchNoteByDate(request);
            } catch (e) {
                UiUtilsFacades.notice(e instanceof Error ? e.message : "unknown query error");
                return undefined;
            }
        },
        [query]
    )
}

export function useSearchNoteByLinkNote() {
    const query = useQuery();
    return useCallback(
        (request: SearchNoteByLinkNoteRequest) => {
            try {
                return query.searchNoteByLinkNote(request);
            } catch (e) {
                UiUtilsFacades.notice(e instanceof Error ? e.message : "unknown query error");
                return undefined;
            }
        },
        [query]
    )
}

export function useSearchNoteByRootNote() {
    const query = useQuery();
    return useCallback(
        (request: SearchNoteByRootNoteRequest) => {
            try {
                return query.searchNoteByRootNote(request)
            } catch (e) {
                UiUtilsFacades.notice(e instanceof Error ? e.message : "unknown query error");
                return undefined;
            }
        },
        [query]
    )
}