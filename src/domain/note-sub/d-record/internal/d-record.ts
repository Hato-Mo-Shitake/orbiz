import { DateTime } from "../../../../_shared/date-time.vo";
import { IssueError } from "../../../../_shared/error";
import { PlainDate } from "../../../../_shared/plain-date.vo";
import { PlainYMD } from "../../../../_shared/types";
import { isIntegerLike } from "../../../../_shared/utils";
import { UtilsFacades } from "../../../../_shared/utils-facades";
import { DRecordSrc } from "../../../../app/orbiz-resolver.types";
import { NoteId, NoteIdList } from "../../../note";
import { DRecordId } from "./d-record-id.vo";
import { DRecordPath } from "./d-record-path.vo";
import { dRecordNoteIdsKeys } from "./d-record.const";
import { DRecordEntry, DRecordNoteIdsKey, DRecordNoteIdsRecord, } from "./d-record.types";

export class DRecord {
    readonly entryVersion: number;

    readonly createdAt: DateTime;
    readonly entryModifiedAt: DateTime;
    readonly path: DRecordPath;
    private _noteIdsRecord: DRecordNoteIdsRecord;

    private constructor(props: DRecordEntry) {
        const version = props.entryVersion;
        if (!isIntegerLike(version)) {
            throw new IssueError({
                title: "DomainError: DRecord",
                layer: "domain",
                location: "DRecord.constructor()",
                message: `version is not integer, version: ${version}`,
            });
        }

        this.entryVersion = version;
        this.createdAt = props.createdAt;
        this.entryModifiedAt = props.entryModifiedAt;
        this.path = props.path;
        this._noteIdsRecord = props.noteIdsRecord;
    }

    static construct(props: DRecordEntry) {
        return new DRecord(props);
    }
    static create(
        params: {
            date: DRecordSrc,
            noteIdsRecord?: DRecordNoteIdsRecord,
        },
        spaceName: string
    ): DRecord {
        const now = UtilsFacades.clock.nowDateTime();
        const path = DRecordPath.create(
            params.date,
            spaceName
        );

        return DRecord.construct({
            entryVersion: 1,
            createdAt: now,
            entryModifiedAt: now,
            path,
            noteIdsRecord: params.noteIdsRecord || {}
        });
    }

    get id(): DRecordId {
        return this.path.recordId;
    }

    get plainDate(): PlainDate {
        return this.id.toPlainDate();
    }
    get date(): Date {
        return this.id.toDate();
    }

    get ymd(): PlainYMD {
        return this.id.toYMD();
    }
    get y(): number {
        return this.plainDate.y;
    }
    get m(): number {
        return this.plainDate.m;
    }
    get d(): number {
        return this.plainDate.d;
    }

    isToday(): boolean {
        return this.id.isToday();
    }

    isFuture(): boolean {
        return this.id.isFuture();
    }

    getNoteIds(dateKey: DRecordNoteIdsKey): NoteIdList | undefined {
        return this._noteIdsRecord[dateKey];
    }

    withNoteIds(dateKey: DRecordNoteIdsKey, newNoteIds: NoteIdList): DRecord {
        const currentIds = this.getNoteIds(dateKey);
        if (currentIds && newNoteIds.equals(currentIds)) return this;

        return DRecord.construct({
            ...this.getEntry(),
            noteIdsRecord: {
                ...this._noteIdsRecord,
                [dateKey]: newNoteIds
            }
        });
    }
    addNoteId(dateKey: DRecordNoteIdsKey, ids: NoteId | NoteIdList): DRecord {
        const currentIds = this.getNoteIds(dateKey);

        const newNoteIds = currentIds?.add(ids)
            || (ids instanceof NoteId ? NoteIdList.fromNoteIdArray([ids]) : ids);
        if (currentIds && newNoteIds.equals(currentIds)) return this;

        return DRecord.construct({
            ...this.getEntry(),
            noteIdsRecord: {
                ...this._noteIdsRecord,
                [dateKey]: newNoteIds
            }
        });
    }
    addNoteIdsRecord(idsRecord: DRecordNoteIdsRecord): DRecord {
        const newRecord: DRecordNoteIdsRecord = {}
        for (const key of dRecordNoteIdsKeys) {
            const currentIds = this._noteIdsRecord[key];
            const addIds = idsRecord[key];
            if (currentIds?.isNotEmpty()) {
                newRecord[key] = addIds?.isNotEmpty() ? currentIds.add(addIds) : currentIds;
                // BUG: addIdsがemptyのNoteIdListの時、元のデータが消える。
                // newRecord[key] = addIds ? currentIds.add(addIds) : undefined;
            } else {
                newRecord[key] = addIds;
            }
        }

        return DRecord.construct({
            ...this.getEntry(),
            noteIdsRecord: newRecord
        });
    }
    removeNoteId(dateKey: DRecordNoteIdsKey, id: NoteId): DRecord {
        const currentIds = this.getNoteIds(dateKey);
        if (currentIds === undefined || currentIds.isEmpty()) return this;

        const newNoteIds = currentIds.remove(id);
        if (newNoteIds.equals(currentIds)) return this;

        return DRecord.construct({
            ...this.getEntry(),
            noteIdsRecord: {
                ...this._noteIdsRecord,
                [dateKey]: newNoteIds
            }
        });
    }

    entryVersionUp(now: DateTime): DRecord {
        return DRecord.construct({
            ...this.getEntry(),
            entryVersion: (this.entryVersion + 1),
            entryModifiedAt: now,
        });
    }

    // versionUp(): DRecord {
    //     return DRecord.construct({
    //         ...this.getEntry(),
    //         entryVersion: this.entryVersion + 1
    //     });
    // }
    getEntry(): DRecordEntry {
        return {
            entryVersion: this.entryVersion,
            createdAt: this.createdAt,
            entryModifiedAt: this.entryModifiedAt,
            path: this.path,
            noteIdsRecord: this._noteIdsRecord
        }
    }
}