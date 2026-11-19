import { useCallback } from "react";
import { Path } from "../../../../../_shared/path.vo";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { NoteId } from "../../../../../domain/note";
import { useCommand, useOrbizResolver } from "../../../../context/use-context";

export function useTrashNote(
    onTrashed?: (path: Path) => void,
    setIsProcessing?: (isProcessing: boolean) => void,
) {
    const command = useCommand();
    const orbizResolver = useOrbizResolver();

    return useCallback(async (
        id: NoteId
    ) => {
        try {
            setIsProcessing?.(true);
            const path = await command.trashNote.exec(id);
            UiUtilsFacades.notice(`Success: Note is trashed! : ${path.lastSegment!.value}`)
            onTrashed?.(path);
            setIsProcessing?.(false);
        } catch (e) {
            const msg = (e instanceof Error) ? e.message : "unknown error";
            UiUtilsFacades.alert(`Error: ${msg}`);
            setIsProcessing?.(false);
        }
    }, [command, orbizResolver]);
}