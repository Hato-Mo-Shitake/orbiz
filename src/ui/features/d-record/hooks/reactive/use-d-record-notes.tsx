import { useEffect, useState } from "react";
import { NoteCollection, NoteIdList } from "../../../../../domain/note";
import { DRecord, DRecordNoteIdsKey } from "../../../../../domain/note-sub/d-record";
import { useFindNotes } from "../../../note/hooks/query/use-get-notes";
import { useOnDRecordChanged } from "../command/use-d-record-subscriber";

export function useDRecordNotes(dRecord: DRecord, dateKey: DRecordNoteIdsKey): NoteCollection | undefined {
    // TODO: trashNote時、d-recordのmodifiedAtにトラッシュしたノートのIDが残存してエラーになるので一旦findで取得。
    const findNotes = useFindNotes();
    const onDRecordChanged = useOnDRecordChanged();

    const noteIds = dRecord.getNoteIds(dateKey);

    const [notes, setNotes] = useState(
        noteIds ? findNotes(noteIds) : undefined
    );

    const set = (noteIds: NoteIdList | undefined) => {
        setNotes(noteIds ? findNotes(noteIds) : undefined)
    }
    useEffect(() => {
        const unsubscribe = onDRecordChanged((newDRecord, oldDRecord) => {
            const newList = newDRecord.getNoteIds(dateKey);
            const oldList = oldDRecord?.getNoteIds(dateKey);

            const isUnchanged = !newList
                ? !oldList
                : oldList?.equals(newList);

            if (isUnchanged) {
                return;
            }

            set(newList);
        });

        return () => {
            unsubscribe();
        }
    }, [dRecord, dateKey]);

    return notes;
}