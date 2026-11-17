import { QueryError } from "../../../../_shared/error";
import { UtilsFacades } from "../../../../_shared/utils-facades";
import { IssueStore } from "../../../stores/issue-store";
import { LogStore } from "../../../stores/log-store";

export function handleQuery<T>({
    callback, issueStore, logStore, queryName
}: {
    callback: () => T,
    issueStore: IssueStore,
    logStore: LogStore,
    queryName: string,
}): T {
    const now = UtilsFacades.clock.nowDateTime();

    try {
        return callback();
    } catch (e) {
        issueStore.addAnyError(e);
        const errorMsg = e instanceof Error ? e.message : "unknown";

        const errLogMsg = `Failed to ${queryName}`;
        logStore.add({
            kind: "query-failed",
            message: errLogMsg,
            createdAt: now,
        });

        throw new QueryError(`${errLogMsg}: ${errorMsg}`);
    }
}

export async function handleAsyncQuery<T>({
    callback, issueStore, logStore, queryName
}: {
    callback: () => Promise<T>,
    issueStore: IssueStore,
    logStore: LogStore,
    queryName: string,
}): Promise<T> {
    const now = UtilsFacades.clock.nowDateTime();

    try {
        return await callback();
    } catch (e) {
        issueStore.addAnyError(e);
        const errorMsg = e instanceof Error ? e.message : "unknown";

        const errLogMsg = `Failed to ${queryName}`;
        logStore.add({
            kind: "query-failed",
            message: errLogMsg,
            createdAt: now,
        });

        throw new QueryError(`${errLogMsg}: ${errorMsg}`);
    }
}