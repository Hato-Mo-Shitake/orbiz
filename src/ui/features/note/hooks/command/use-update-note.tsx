import { useCallback } from "react";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { AllAnyNoteMetadata, AnyNote, AnyNoteDS, NoteId, NoteKind, NoteName } from "../../../../../domain/note";
import { useCommand, useQuery } from "../../../../context/use-context";

export function useUpdateNote(
    onUpdated?: (note: AnyNote) => void,
    setIsProcessing?: (isProcessing: boolean) => void,
) {
    const command = useCommand();

    return useCallback(async ({ originalNote, newKind, newName, newMetadata }: {
        originalNote: AnyNote,
        newKind?: NoteKind,
        newName?: NoteName,
        newMetadata?: AllAnyNoteMetadata,
    }) => {
        try {
            setIsProcessing?.(true);
            // const now = UtilsFacades.clock.nowDateTime();
            const newNote = await command.updateNote.exec(AnyNoteDS.updateAnyNote(originalNote, {
                newMetadata,
                newKind,
                newName
            }));
            UiUtilsFacades.notice(`Success: Note is updated! : ${newNote.name.value}`)
            onUpdated?.(newNote);
        } catch (e) {
            const msg = (e instanceof Error) ? e.message : "unknown error";
            UiUtilsFacades.alert(`Error: ${msg}`);
        } finally {
            setIsProcessing?.(false)
        }
    }, [command, onUpdated, setIsProcessing])
}


export function useUpdateNoteMetadata(
    onUpdated?: (note: AnyNote) => void,
    setIsProcessing?: (isProcessing: boolean) => void,
) {
    const command = useCommand();

    return useCallback(async (
        originalNote: AnyNote,
        newMetadata: AllAnyNoteMetadata,
    ) => {
        try {
            setIsProcessing?.(true);
            // const now = UtilsFacades.clock.nowDateTime();
            const newNote = await command.updateNote.exec(AnyNoteDS.updateAnyNote(originalNote, {
                newMetadata
            }));
            UiUtilsFacades.notice(`Success: Metadata is updated! : ${newNote.name.value}`)
            onUpdated?.(newNote);

        } catch (e) {
            const msg = (e instanceof Error) ? e.message : "unknown error";
            UiUtilsFacades.alert(`Error: ${msg}`);
        } finally {
            setIsProcessing?.(false)
        }
    }, [command, onUpdated, setIsProcessing])
}


export function useUpdateNoteName(
    onUpdated?: (note: AnyNote) => void,
    setIsProcessing?: (isProcessing: boolean) => void,
) {
    const command = useCommand();
    const query = useQuery();

    return useCallback(async (
        noteId: NoteId,
        newName: NoteName,
    ) => {
        try {
            setIsProcessing?.(true);
            const note = await query.readNote(noteId);
            // const now = UtilsFacades.clock.nowDateTime();

            const newNote = await command.updateNote.exec(AnyNoteDS.updateAnyNote(note, {
                newName
            }));
            UiUtilsFacades.notice(`Success: Name is updated! : ${newNote.name.value}`)
            onUpdated?.(newNote);

        } catch (e) {
            const msg = (e instanceof Error) ? e.message : "unknown error";
            UiUtilsFacades.alert(`Error: ${msg}`);
        } finally {
            setIsProcessing?.(false)
        }
    }, [command, query, onUpdated, setIsProcessing])
}