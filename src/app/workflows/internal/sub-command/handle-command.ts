import { DateTime } from "../../../../_shared/date-time.vo";
import { CommandError } from "../../../../_shared/error";
import { AsyncCommit, Commit } from "../../../../_shared/types";
import { UtilsFacades } from "../../../../_shared/utils-facades";
import { IssueStore } from "../../../stores/issue-store";
import { LogStore } from "../../../stores/log-store";

type Params<T> = {
    callback: () => Promise<{
        value: T,
        commitStack: (Commit | AsyncCommit)[]
    }>,
    finishProcess: () => void,
    issueStore: IssueStore,
    logStore: LogStore,
    commandName: string,
    commandSrc: string,
};

export const createCommandCommit = async <T>({
    callback, finishProcess, issueStore, logStore, commandName, commandSrc
}: Params<T>): Promise<{
    value: T,
    commit: AsyncCommit
}> => {
    const now = UtilsFacades.clock.nowDateTime();
    const throwError: (e: unknown, isCommitIssue: boolean) => never
        = throwCommandError(issueStore, logStore, now, commandName, commandSrc);
    try {
        const result = await callback();
        const commit = async () => {
            try {
                for (const c of result.commitStack) {
                    await c();
                }

                logStore.add({
                    kind: "command-success",
                    message: `[${commandName} success] ${commandSrc}`,
                    createdAt: now
                });
            } catch (e) {
                throwError(e, true);
            }
        }

        return {
            value: result.value,
            commit
        }
    } catch (e) {
        throwError(e, false);
    } finally {
        finishProcess();
    }
}

function throwCommandError(issueStore: IssueStore, logStore: LogStore, now: DateTime, commandName: string, commandSrc: string) {
    return (e: unknown, isCommitIssue: boolean): never => {
        issueStore.addAnyError(e, isCommitIssue);
        const errorMsg = e instanceof Error ? e.message : "unknown";
        logStore.add({
            kind: "command-failed",
            message: `[${commandName} failed] ${commandSrc}`,
            createdAt: now,
        });

        throw new CommandError(
            `[${commandName} error] ${commandSrc} -> ${errorMsg}`
        );
    }
}

export async function handleCommand<T>(params: Params<T>): Promise<T> {
    const result = await createCommandCommit(params);
    await result.commit();
    return result.value;
}