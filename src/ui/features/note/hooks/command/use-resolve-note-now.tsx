import { useCallback } from "react";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { UtilsFacades } from "../../../../../_shared/utils-facades";
import { AnyNote, AnyNoteDS } from "../../../../../domain/note";
import { useCommand } from "../../../../context/use-context";
import { useOpenBooleanInputModal } from "../../../../modal/boolean-input-modal";

export function useResolveNoteNow() {
    const openBooleanInputModal = useOpenBooleanInputModal();
    const command = useCommand();

    return useCallback(async (note: AnyNote) => {
        try {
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
    }, [openBooleanInputModal, command]);
}