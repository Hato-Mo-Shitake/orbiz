import { useCallback } from "react";
import { AnyNote } from "../../../../../domain/note";
import { useCommand } from "../../../../context/use-context";

export function useOnNoteChanged() {
    const command = useCommand();

    return useCallback((listener: (newNote?: AnyNote, oldNote?: AnyNote) => void) => {
        const un1 = command.createNote.subscribe((note) => {
            listener(note, undefined);
        });
        const un2 = command.updateNote.subscribe((newNote, oldNote) => {
            listener(newNote, oldNote);
        });
        const un3 = command.trashNote.subscribe((note) => {
            listener(undefined, note);
        })
        return () => {
            un1();
            un2();
            un3();
        }
    }, [command]);
}