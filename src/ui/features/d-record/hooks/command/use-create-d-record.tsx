import { useCallback } from "react";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { DRecordSrc } from "../../../../../app/orbiz-resolver.types";
import { useCommand } from "../../../../context/use-context";

export function useCreateDRecord(params?: {
    // onCreated?: (dRecord: DRecord) => unknown,
    setIsProcessing?: (isProcessing: boolean) => void,
}) {
    const command = useCommand();
    const setIsProcessing = params?.setIsProcessing;

    return useCallback(async (src: DRecordSrc) => {
        try {
            setIsProcessing?.(true);
            const dRecord = await command.saveDRecord.exec(src);

            setIsProcessing?.(false);
            UiUtilsFacades.notice(`Success: DRecord is created! : ${dRecord.plainDate.toString()}`)
            return dRecord;
            // onCreated?.(dRecord);
        } catch (e) {
            const msg = (e instanceof Error) ? e.message : "unknown error";
            UiUtilsFacades.alert(`Error: ${msg}`);
            return null;
        } finally {
            setIsProcessing?.(false);
        }
    }, [setIsProcessing, command])
}