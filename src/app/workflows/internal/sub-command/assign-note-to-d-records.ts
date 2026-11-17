import { IssueError } from "../../../../_shared/error";
import { AsyncCommit } from "../../../../_shared/types";
import { joinLines } from "../../../../_shared/utils";
import { AnyNote, anyNoteDateKeys, AnyNoteDS } from "../../../../domain/note";
import { DRecord, DRecordPath } from "../../../../domain/note-sub/d-record";
import { DRecordIo } from "../../../io/d-record-io.types";
import { OrbizSettingIndex } from "../../../stores/orbiz-setting-store.types";
import { SaveDRecord } from "../command/save-d-record";

export const assignNoteToDRecords = ({ saveDRecord, dRecordIo, orbizSettingIndex }: {
    saveDRecord: SaveDRecord,
    dRecordIo: DRecordIo,
    orbizSettingIndex: OrbizSettingIndex,
}) => {
    return async ({ newNote, oldNote }: {
        newNote?: AnyNote,
        oldNote?: AnyNote,
    }): Promise<AsyncCommit> => {
        if (!newNote && !oldNote) {
            return async () => { }
        }

        const spaceName = orbizSettingIndex.get().spaceName;
        const dRecordMap: Map<string, DRecord> = new Map();

        for (const dateKey of anyNoteDateKeys) {
            const newDate = newNote
                ? AnyNoteDS.extractNoteDate(newNote, dateKey)
                : undefined;
            const newYmdKey = newDate?.toString("yyyy-MM-dd");

            const oldDate = oldNote
                ? AnyNoteDS.extractNoteDate(oldNote, dateKey)
                : undefined;
            const oldYmdKey = oldDate?.toString("yyyy-MM-dd");

            if (newYmdKey === oldYmdKey) continue;

            if (newNote && newDate && newYmdKey) {
                const newDRecordPath = DRecordPath.create(newDate, spaceName);
                const dRecord = dRecordMap.get(newYmdKey)
                    ?? (await dRecordIo.get(newDRecordPath))
                    ?? DRecord.create({ date: newDate }, spaceName);
                dRecordMap.set(
                    newYmdKey,
                    dRecord.addNoteId(dateKey, newNote.id)
                );
            }

            if (oldNote && oldDate && oldYmdKey) {
                const oldDRecordPath = DRecordPath.create(oldDate, spaceName);
                const dRecord = dRecordMap.get(oldYmdKey)
                    ?? (await dRecordIo.get(oldDRecordPath));

                if (!dRecord) {
                    throw new IssueError({
                        title: "SubCommand Error: assignNoteToDRecords",
                        layer: "app",
                        location: "assignNoteToDRecords()",
                        message: joinLines([
                            `Not found d-record assigned one note.`,
                            `note id: ${oldNote.id.value},`,
                            `date key: ${dateKey}, date: ${oldYmdKey}`
                        ])
                    });
                }

                dRecordMap.set(
                    oldYmdKey,
                    dRecord.removeNoteId(dateKey, oldNote.id)
                );
            }
        }

        const commitStack: AsyncCommit[] = [];
        for (const d of dRecordMap.values()) {
            const save = await saveDRecord.createCommit({ d });
            commitStack.push(async () => {
                await save.commit();
            });
        }

        return async () => {
            for (const c of commitStack) {
                await c();
            }
        }
    }
}