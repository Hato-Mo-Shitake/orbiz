import { DateTime } from "../../../../_shared/date-time.vo";
import { PlainDate } from "../../../../_shared/plain-date.vo";
import { DRecordSrc } from "../../../../app/orbiz-resolver.types";
import { DRecord } from "./d-record";
import { DRecordId } from "./d-record-id.vo";
import { DRecordPath } from "./d-record-path.vo";
import { dRecordNoteIdsKeys } from "./d-record.const";
import { DRecordNoteIdsKey, DRecordNoteIdsRecord } from "./d-record.types";


export function aggregateNoteIds(dRecords: DRecord[], keys?: DRecordNoteIdsKey[]) {
    const noteIds: DRecordNoteIdsRecord = {};

    for (const dRecord of dRecords) {
        for (const key of dRecordNoteIdsKeys) {
            if (!keys || keys.includes(key)) {
                const ids = noteIds[key];
                const idsByDRecord = dRecord.getNoteIds(key);
                if (ids === undefined) {
                    noteIds[key] = idsByDRecord;
                } else {
                    if (idsByDRecord) noteIds[key] = ids.add(idsByDRecord);
                }
            }
        }
    }

    return noteIds;
}

export function toPlainDate(src: DRecordSrc): PlainDate {
    if (src instanceof PlainDate) return src;
    if (src instanceof Date) return PlainDate.from(src);
    if (src instanceof DateTime) return src.toPlainDate();
    if (src instanceof DRecordId) return src.toPlainDate();
    if (src instanceof DRecordPath) return src.toPlainDate();

    return PlainDate.from(src);
}

export function toDateTime(src: DRecordSrc): DateTime {
    if (src instanceof PlainDate) return DateTime.from(src);
    if (src instanceof Date) return DateTime.from(src);
    if (src instanceof DateTime) return src;
    if (src instanceof DRecordId) return src.toDateTime();
    if (src instanceof DRecordPath) return src.toDateTime();

    return DateTime.from(PlainDate.from(src));
}