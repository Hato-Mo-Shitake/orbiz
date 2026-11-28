import { useCallback } from "react";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { AnyNoteDS, NoteId, TaskStatus } from "../../../../../domain/note";
import { useCommand, useQuery } from "../../../../context/use-context";

export function useUpdateNoteTaskStatus() {
    const command = useCommand();
    const query = useQuery();
    return useCallback(async (noteId: NoteId, newStatus: TaskStatus) => {
        try {
            const note = await query.readNote(noteId);
            const name = note.name.value;
            if (!AnyNoteDS.hasTaskStatus(note)) {
                UiUtilsFacades.alert(`Note has not task status: ${name}`);
                return;
            }

            const newNote = AnyNoteDS.updateAnyNote(note, {
                newMetadata: {
                    status: newStatus
                }
            });
            await command.updateNote.exec(newNote);
            UiUtilsFacades.notice(`Update ${name}: ${note.status.value}  -> ${newStatus.value}`);
        } catch (e) {
            const msg = (e instanceof Error) ? e.message : "unknown error";
            UiUtilsFacades.alert(`Error: ${msg}`);
        }
    }, [command, query])
}