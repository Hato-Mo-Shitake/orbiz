import { NoteIdList, NoteNameList } from "../../../../domain/note";
import { OrbizResolver } from "../../../orbiz-resolver.types";
import { IssueStore } from "../../../stores/issue-store";
import { LogStore } from "../../../stores/log-store";
import { NoteIdIndex } from "../../../stores/note-store.types";
import { findNotes as subFindNotes, getNotes as subGetNotes } from "../sub-query/get-notes";
import { handleQuery } from "../sub-query/handle-query";

export function getNotes({ orbizResolver, noteIdIndex, issueStore, logStore }: {
    orbizResolver: OrbizResolver, noteIdIndex: NoteIdIndex,
    issueStore: IssueStore, logStore: LogStore
}) {
    return (src: NoteIdList | NoteNameList) => {
        const callback = () => {
            return subGetNotes(orbizResolver, noteIdIndex)(src);
        }

        return handleQuery({
            callback,
            issueStore,
            logStore,
            queryName: "getNotes"
        });
    }
}

export function findNotes({ orbizResolver, noteIdIndex, issueStore, logStore }: {
    orbizResolver: OrbizResolver, noteIdIndex: NoteIdIndex,
    issueStore: IssueStore, logStore: LogStore
}) {
    return (src: NoteIdList | NoteNameList) => {
        const callback = () => {
            return subFindNotes(orbizResolver, noteIdIndex)(src);
        }

        return handleQuery({
            callback,
            issueStore,
            logStore,
            queryName: "findNotes"
        });
    }
}