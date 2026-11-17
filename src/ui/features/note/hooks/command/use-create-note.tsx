import { useCallback } from "react";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { AnyNote, NewAnyNoteParams } from "../../../../../domain/note";
import { useCommand } from "../../../../context/use-context";

export function useCreateNote(params: {
    onCreated?: (note: AnyNote) => void,
    setIsProcessing?: (isProcessing: boolean) => void,
}) {

    // const store = useStore();
    // const io = useIo();
    const command = useCommand();
    const { onCreated, setIsProcessing } = params;

    return useCallback(async (noteParams: NewAnyNoteParams) => {
        try {
            setIsProcessing?.(true);
            // const note = await CommandMap.createNote(
            //     request,
            //     { ...store, ...io }
            // );
            const note = await command.createNote.exec(noteParams)
            setIsProcessing?.(false);
            UiUtilsFacades.notice("Success: Note is created!!")
            onCreated?.(note);

        } catch (e) {
            const msg = (e instanceof Error) ? e.message : "unknown error";
            UiUtilsFacades.alert(`Error: ${msg}`);
        } finally {
            setIsProcessing?.(false);
        }
    }, [onCreated, setIsProcessing, command])
}
