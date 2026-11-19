import { useState } from "react";
import { AllAnyNoteMetadata, AnyNote, NoteId, NoteKind, NoteName } from "../../../../../domain/note";
import { Button } from "../../../../shared/components/atoms/button";
import { Divider } from "../../../../shared/components/atoms/divider";
import { VStack } from "../../../../shared/components/atoms/stack";
import { Text } from "../../../../shared/components/atoms/text";
import { Field } from "../../../../shared/components/molecules/field";
import { useUpdateNote } from "../../hooks/command/use-update-note";
import { useGetLatestActiveNoteId } from "../../hooks/query/use-get-latest-active-note-id";
import { useFindNote } from "../../hooks/query/use-get-note";
import { EditableNoteMetadataForm } from "../molecules/editable-note-metadata-form";
import { NoteKindInput } from "../molecules/note-kind-input";
import { NoteNameInput } from "../molecules/note-name-input";
import { NoteSelect } from "../molecules/note-select";

type Props = {
    defaultNoteId?: NoteId,
    onUpdated?: (note: AnyNote) => unknown;
}

export function NoteMetadataUpdater({
    defaultNoteId,
    onUpdated
}: Props) {
    const getLatestActiveNoteId = useGetLatestActiveNoteId();
    const findNote = useFindNote();

    const [originalNote, setOriginalNote] = useState<AnyNote | undefined>(() => {
        return (defaultNoteId ?? getLatestActiveNoteId()) ? findNote(defaultNoteId) : undefined
    });

    return (
        <VStack gap={8}>
            <Field label="update note" labelSize="lg">
                <NoteSelect
                    note={originalNote}
                    onChange={setOriginalNote}
                />
                <Text weight="bold" variant="accent" size="lg">
                    update to 【{originalNote?.name.value ?? "null"}】
                </Text>
            </Field>

            <Divider />

            {originalNote && (
                <UpdateForm
                    originalNote={originalNote}
                    onUpdated={onUpdated}
                />
            )}
        </VStack>
    )
}


type UpdateFormProps = {
    originalNote: AnyNote;
    onUpdated?: (note: AnyNote) => void;
};

function UpdateForm({
    originalNote,
    onUpdated,
}: UpdateFormProps) {
    const [isProcessing, setIsProcessing] = useState(false);
    const updateNote = useUpdateNote(onUpdated, setIsProcessing);

    const [newName, setNewName] = useState<NoteName | undefined>(originalNote.name);
    const [newKind, setNewKind] = useState<NoteKind>(originalNote.kind);
    const [newMetadata, setNewMetadata] = useState<AllAnyNoteMetadata>({});

    const update = async () => {
        await updateNote({
            originalNote,
            newKind,
            newName,
            newMetadata
        });
    };

    return <>
        <NoteNameInput
            name={newName}
            onChange={setNewName}
        />
        <NoteKindInput
            kind={newKind}
            onChange={setNewKind}
        />
        <EditableNoteMetadataForm
            noteKind={newKind}
            originalNote={originalNote}
            metadata={newMetadata}
            onChange={setNewMetadata}
        />

        <Divider />

        <Button
            variant="primary"
            onClick={update}
            loading={isProcessing}
        >
            Update!!
        </Button>
    </>
}