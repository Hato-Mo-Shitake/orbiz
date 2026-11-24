/* eslint-disable no-restricted-imports -- indexでは無視*/

import { aggregateNoteIds, toDateTime, toPlainDate } from "./internal/d-record.service";

export { DRecord } from "./internal/d-record";
export { DRecordIdList } from "./internal/d-record-id-list.vo";
export { DRecordId } from "./internal/d-record-id.vo";
export { DRecordPath } from "./internal/d-record-path.vo";
export { dRecordNoteIdsKeys } from "./internal/d-record.const";
export type { DRecordEntry, DRecordNoteIdsKey, DRecordNoteIdsRecord } from "./internal/d-record.types";

export class DRecordDS {
    static toPlainDate = toPlainDate;
    static toDateTime = toDateTime;
    static aggregateNoteIds = aggregateNoteIds;
}

/* eslint-enable no-restricted-imports -- indexでは無視*/