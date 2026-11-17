import { DateTime } from "../../../../_shared/date-time.vo";
import { IssueError } from "../../../../_shared/error";
import { PlainDate } from "../../../../_shared/plain-date.vo";
import { AsyncCommit, Commit, Unsubscribe } from "../../../../_shared/types";
import { UtilsFacades } from "../../../../_shared/utils-facades";
import { NoteIdList } from "../../../../domain/note";
import { DRecord, DRecordNoteIdsKey, dRecordNoteIdsKeys, DRecordPath } from "../../../../domain/note-sub/d-record";
import { DRecordIo } from "../../../io/d-record-io.types";
import { IssueStore } from "../../../stores/issue-store";
import { LogStore } from "../../../stores/log-store";
import { OrbizSettingIndex } from "../../../stores/orbiz-setting-store.types";
import { createCommandCommit } from "../sub-command/handle-command";

type Deps = {
    dRecordIo: DRecordIo,
    orbizSettingIndex: OrbizSettingIndex,
    issueStore: IssueStore,
    logStore: LogStore,
}

type HandleDRecordSaved = (newDRecord: DRecord, oldDRecord?: DRecord) => unknown;
type Request = { d: DRecord | DateTime | PlainDate | Date, addNoteIds?: Partial<Record<DRecordNoteIdsKey, NoteIdList>> };
export class SaveDRecord {
    private _listeners: Set<HandleDRecordSaved> = new Set();

    constructor(
        private _deps: Deps
    ) {
    }

    async exec(request: Request, commandContest = ""): Promise<DRecord> {
        const { value, commit } = await this.createCommit(request, commandContest);
        await commit();
        return value;
    }

    async createCommit({ d, addNoteIds }: Request, commandContest = ""): Promise<{ value: DRecord, commit: AsyncCommit }> {
        const { dRecordIo, orbizSettingIndex, issueStore, logStore } = this._deps;
        const callback = async () => {
            const commitStack: (Commit | AsyncCommit)[] = [];

            let existsOldDRecord = false;
            const currentDRecord = await (async () => {
                if (d instanceof DRecord) {
                    const dRecord = await dRecordIo.get(d.path);
                    if (dRecord) {
                        if (dRecord.entryVersion !== d.entryVersion) {
                            throw new IssueError({
                                title: "CommandError: SaveDRecord",
                                layer: "app",
                                location: "SaveDRecord",
                                message: `not equals entry version: arg's ${d.entryVersion} ≠ ${dRecord.entryVersion}`
                            });
                        }
                        existsOldDRecord = true;
                    }
                    return d;
                } else {
                    const dRecord = await dRecordIo.get(
                        DRecordPath.create(d, orbizSettingIndex.getSpaceName())
                    );
                    if (dRecord) {
                        existsOldDRecord = true;
                        return dRecord;
                    }
                    return DRecord.create({ date: d }, orbizSettingIndex.getSpaceName());
                }
            })();

            const newDRecord = (() => {
                let newD = currentDRecord;
                if (addNoteIds) {
                    for (const key of dRecordNoteIdsKeys) {
                        const addIds = addNoteIds[key];
                        if (addIds) {
                            newD = currentDRecord.addNoteId(key, addIds);
                        }
                    }
                }
                return newD;
            })();

            if (newDRecord === currentDRecord) {
                return {
                    value: newDRecord,
                    commitStack
                }
            }

            const saved = await dRecordIo.save(
                existsOldDRecord
                    ? newDRecord.entryVersionUp(UtilsFacades.clock.nowDateTime())
                    : newDRecord
            );

            commitStack.push(saved.commit);
            commitStack.push(() => {
                this._notify(newDRecord, saved.oldDRecord)
            });

            return {
                value: newDRecord,
                commitStack
            }
        }

        const date = this._getFormattedDate(d);
        const commandName = commandContest ? `SaveDRecord(${commandContest})` : "SaveDRecord";
        return createCommandCommit({
            callback,
            issueStore,
            logStore,
            commandName,
            commandSrc: `d-record: ${date}`
        });
    }

    subscribe(listener: HandleDRecordSaved): Unsubscribe {
        this._listeners.add(listener);
        return () => {
            this._listeners.delete(listener);
        }
    }

    private _notify(newDRecord: DRecord, oldDRecord?: DRecord) {
        this._listeners.forEach(l => l(newDRecord, oldDRecord));
    }

    private _getFormattedDate(request: DRecord | DateTime | PlainDate | Date): string {
        if (request instanceof DRecord) {
            return request.plainDate.toString();
        } else if (request instanceof Date) {
            return UtilsFacades.clock.toString(request, "yyyy-MM-dd");
        } else if (request instanceof DateTime) {
            return request.toString("yyyy-MM-dd");
        } else {
            return request.toString();
        }
    }
}