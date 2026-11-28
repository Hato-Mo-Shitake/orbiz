import { useCallback } from "react";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { UtilsFacades } from "../../../../../_shared/utils-facades";
import { AnyNoteDS, NoteId } from "../../../../../domain/note";
import { useCommand, useQuery } from "../../../../context/use-context";
import { useOpenBooleanInputModal } from "../../../../modal/boolean-input-modal";

export function useResolveNoteNow() {
    const openBooleanInputModal = useOpenBooleanInputModal();
    const command = useCommand();
    const query = useQuery();
    return useCallback(async (noteId: NoteId) => {
        try {
            const note = await query.readNote(noteId);
            const name = note.name.value;
            if (!AnyNoteDS.hasResolvedAt(note)) {
                UiUtilsFacades.alert(`Note has not resolved attribute: ${name}`);
                return;
            }
            const ok = await openBooleanInputModal("Resolve now?");
            if (ok) {
                const now = UtilsFacades.clock.nowDateTime();
                const newNote = AnyNoteDS.updateAnyNote(note, {
                    newMetadata: {
                        resolvedAt: now
                    }
                });
                await command.updateNote.exec(newNote);
                UiUtilsFacades.notice(`Resolve ${name}: ${now.toString()}`);
            }
        } catch (e) {
            const msg = (e instanceof Error) ? e.message : "unknown error";
            UiUtilsFacades.alert(`Error: ${msg}`);
        }
    }, [openBooleanInputModal, command, query]);
}