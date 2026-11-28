import { useState } from "react";
import { AllAnyNoteMetadata, AnyNote, NoteId } from "../../../../../domain/note";
import { Button } from "../../../../shared/components/atoms/button";
import { Divider } from "../../../../shared/components/atoms/divider";
import { VStack } from "../../../../shared/components/atoms/stack";
import { Text } from "../../../../shared/components/atoms/text";
import { Field } from "../../../../shared/components/molecules/field";
import { useUpdateNoteMetadata } from "../../hooks/command/use-update-note";
import { useGetLatestActiveNoteId } from "../../hooks/query/use-get-latest-active-note-id";
import { useFindNote } from "../../hooks/query/use-get-note";
import { EditableNoteMetadataForm } from "../molecules/editable-note-metadata-form";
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

    const originalNoteId = defaultNoteId ?? getLatestActiveNoteId();
    const [originalNote, setOriginalNote] = useState<AnyNote | undefined>(() => {
        return originalNoteId ? findNote(originalNoteId) : undefined
    });

    return (
        <VStack gap={8}>
            <Field label="update note metadata" labelSize="lg">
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
                <NoteMetadataForm
                    originalNote={originalNote}
                    onUpdated={onUpdated}
                />
            )}
        </VStack>
    );
}

type NoteMetadataFormProps = {
    originalNote: AnyNote;
    onUpdated?: (note: AnyNote) => void;
};

function NoteMetadataForm({
    originalNote,
    onUpdated,
}: NoteMetadataFormProps) {
    const [isProcessing, setIsProcessing] = useState(false);
    const updateMetadata = useUpdateNoteMetadata(onUpdated, setIsProcessing);
    const [newMetadata, setNewMetadata] = useState<AllAnyNoteMetadata>({});

    const update = async () => {
        await updateMetadata(originalNote, newMetadata);
    };

    return <>
        <EditableNoteMetadataForm
            noteKind={originalNote.kind}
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