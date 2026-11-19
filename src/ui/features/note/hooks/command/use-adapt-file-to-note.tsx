import { useCallback } from "react";
import { Path } from "../../../../../_shared/path.vo";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";

import { AnyNote, NewAnyNoteParams } from "../../../../../domain/note";
import { useCommand } from "../../../../context/use-context";


export function useAdaptFileToNote(params: {
    onAdapted?: (note: AnyNote) => void,
    setIsProcessing?: (isProcessing: boolean) => void,
}) {
    const command = useCommand();
    const { onAdapted, setIsProcessing } = params;

    return useCallback(async (request: {
        basedFilePath: Path,
        noteParams: NewAnyNoteParams
    }) => {
        try {
            setIsProcessing?.(true);
            const { noteParams, basedFilePath } = request;
            const note = await command.createNote.execAdaptFile({
                noteParams,
                basedFilePath
            });
            setIsProcessing?.(false);
            UiUtilsFacades.notice(`Success: File is adapted to note! : ${note.name.value}`);
            onAdapted?.(note)
        } catch (e) {
            const msg = (e instanceof Error) ? e.message : "unknown error";
            UiUtilsFacades.alert(`Error: ${msg}`);
            setIsProcessing?.(false);
        } finally {
            setIsProcessing?.(false);
        }
    }, [command, onAdapted, setIsProcessing])
}