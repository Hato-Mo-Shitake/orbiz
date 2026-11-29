import { DateTime } from "../../../../_shared/date-time.vo";
import { IssueError } from "../../../../_shared/error";
import { PlainDate } from "../../../../_shared/plain-date.vo";
import { AsyncCommit, Commit, PlainYMD, Unsubscribe } from "../../../../_shared/types";
import { UtilsFacades } from "../../../../_shared/utils-facades";
import { NoteIdList } from "../../../../domain/note";
import { DRecord, DRecordDS, DRecordNoteIdsKey, DRecordPath } from "../../../../domain/note-sub/d-record";
import { DRecordIo } from "../../../io/d-record-io.types";
import { DRecordSrc } from "../../../orbiz-resolver.types";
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
type RequestAddNoteIds = {
    d: PlainDate | DateTime | PlainYMD | Date,
    addNoteIds: Partial<Record<DRecordNoteIdsKey, NoteIdList>>
};
type Request = DRecord | DRecordSrc;

// HACK: 処理の共通化要検討。
export class SaveDRecord {
    private _listeners: Set<HandleDRecordSaved> = new Set();
    private _isProcessing = false;

    constructor(
        private _deps: Deps
    ) {
    }

    async exec(request: Request, commandContext = ""): Promise<DRecord> {
        const { value, commit } = await this.createCommit(request, commandContext);
        await commit();
        return value;
    }

    async execAddNoteIds(request: RequestAddNoteIds, commandContext = ""): Promise<DRecord> {
        const { value, commit } = await this.createCommitAddNoteIds(request, commandContext);
        await commit();
        return value;
    }

    async createCommitAddNoteIds({ d, addNoteIds }: RequestAddNoteIds, commandContext = ""): Promise<{ value: DRecord, commit: AsyncCommit }> {
        const { dRecordIo, orbizSettingIndex, issueStore, logStore } = this._deps;

        const callback = async () => {
            if (this._isProcessing) {
                throw new IssueError({
                    title: "CommandError: SaveDRecord",
                    layer: "app",
                    location: "UpdateNote.createCommitAddNoteIds()",
                    message: "OtherCommand(SaveDRecord) is processing."
                });
            }

            this._isProcessing = true;
            const commitStack: (Commit | AsyncCommit)[] = [];

            const newDRecord = await (async () => {
                const spaceName = orbizSettingIndex.getSpaceName();
                const dRecordPath = DRecordPath.create(d, spaceName);
                const dRecord = await dRecordIo.get(dRecordPath);
                if (dRecord) {
                    return dRecord
                        .addNoteIdsRecord(addNoteIds)
                        .entryVersionUp(UtilsFacades.clock.nowDateTime());
                } else {
                    return DRecord.create({ date: d, noteIdsRecord: addNoteIds }, spaceName);
                }
            })();

            const saved = await dRecordIo.save(newDRecord);
            commitStack.push(saved.commit);
            commitStack.push(() => {
                this._notify(newDRecord, saved.oldDRecord);
            });
            return {
                value: newDRecord,
                commitStack
            }
        }

        const date = this._getFormattedDate(d);
        const commandName = commandContext ? `SaveDRecord-addNoteIds(${commandContext})` : "SaveDRecord-addNoteIds";
        return createCommandCommit({
            callback,
            finishProcess: () => { this._isProcessing = false },
            issueStore,
            logStore,
            commandName,
            commandSrc: `d-record: ${date}`
        });
    }

    async createCommit(request: Request, commandContext = ""): Promise<{ value: DRecord, commit: AsyncCommit }> {
        const { dRecordIo, orbizSettingIndex, issueStore, logStore } = this._deps;
        const d = request;
        const callback = async () => {
            if (this._isProcessing) {
                throw new IssueError({
                    title: "CommandError: SaveDRecord",
                    layer: "app",
                    location: "UpdateNote.createCommit()",
                    message: "OtherCommand(SaveDRecord) is processing."
                });
            }

            this._isProcessing = true;

            const commitStack: (Commit | AsyncCommit)[] = [];

            if (!(d instanceof DRecord)) {
                const spaceName = orbizSettingIndex.getSpaceName();
                const dRecord = DRecord.create({ date: d }, spaceName);
                const saved = await dRecordIo.save(dRecord);
                if (saved.oldDRecord) {
                    return {
                        value: saved.oldDRecord,
                        commitStack
                    }
                }

                commitStack.push(saved.commit);
                commitStack.push(() => {
                    this._notify(dRecord)
                });
                return {
                    value: dRecord,
                    commitStack
                }
            }

            const oldDRecord = await dRecordIo.get(d.path);
            if (oldDRecord) {
                if (d.entryVersion !== oldDRecord.entryVersion) {
                    throw new IssueError({
                        title: "Invalid entry version",
                        layer: "domain",
                        location: "Command: SaveDRecord.createCommit()",
                        message: `Not equals current entry version, ${d.entryVersion}(arg) ≠ ${oldDRecord.entryVersion}(current)`
                    });
                }
                const newDRecord = d.entryVersionUp(UtilsFacades.clock.nowDateTime());
                const saved = await dRecordIo.save(d.entryVersionUp(UtilsFacades.clock.nowDateTime()));
                commitStack.push(saved.commit);
                commitStack.push(() => {
                    this._notify(newDRecord, saved.oldDRecord)
                });
                return {
                    value: newDRecord,
                    commitStack
                }
            } else {
                const saved = await dRecordIo.save(d);
                commitStack.push(saved.commit);
                commitStack.push(() => {
                    this._notify(d)
                });
                return {
                    value: d,
                    commitStack
                }
            }
        }

        const date = this._getFormattedDate(d);
        const commandName = commandContext ? `SaveDRecord(${commandContext})` : "SaveDRecord";
        return createCommandCommit({
            callback,
            finishProcess: () => { this._isProcessing = false },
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

    private _getFormattedDate(request: DRecord | DRecordSrc): string {
        if (request instanceof DRecord) {
            return request.plainDate.toString();
        } else {
            return DRecordDS.toPlainDate(request).toString();
        }
    }
}