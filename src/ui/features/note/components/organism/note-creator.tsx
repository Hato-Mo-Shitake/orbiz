import { useState } from "react";
import { AnyNote } from "../../../../../domain/note";
import { useCreateNote } from "../../hooks/command/use-create-note";
import { CreateNoteForm } from "../molecules/create-note-form";
import { DefaultNoteCreatorParams } from "./note-creator.types";

type Props = {
    defaultParams?: DefaultNoteCreatorParams,
    onCreated?: (note: AnyNote) => unknown;
}

export const NoteCreator = ({
    defaultParams,
    onCreated,
}: Props) => {
    const [isProcessing, setIsProcessing] = useState(false);
    const createNote = useCreateNote({ onCreated, setIsProcessing });

    return <CreateNoteForm
        onCreate={createNote}
        isProcessing={isProcessing}
        defaultParams={defaultParams}
    />
};