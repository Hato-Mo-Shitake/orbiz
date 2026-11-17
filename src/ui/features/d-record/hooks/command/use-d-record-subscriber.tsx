import { useCallback } from "react";
import { DRecord } from "../../../../../domain/note-sub/d-record";
import { useCommand } from "../../../../context/use-context";

export function useOnDRecordChanged() {
    const command = useCommand();

    return useCallback((listener: (newDRecord: DRecord, oldDRecord?: DRecord) => void) => {
        const un = command.saveDRecord.subscribe(listener);
        return () => {
            un();
        }
    }, [command]);
}