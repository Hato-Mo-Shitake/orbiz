import { useState } from "react";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { AllAnyNoteMetadata, AnyNote, NoteId, NoteKind, NoteName } from "../../../../../domain/note";
import { Button } from "../../../../shared/components/atoms/button";
import { Divider } from "../../../../shared/components/atoms/divider";
import { VStack } from "../../../../shared/components/atoms/stack";
import { Text } from "../../../../shared/components/atoms/text";
import { Field } from "../../../../shared/components/molecules/field";
import { useUpdateNote } from "../../hooks/command/use-update-note";
import { useGetLatestActiveNoteId } from "../../hooks/query/use-get-latest-active-note-id";
import { useFindNote } from "../../hooks/query/use-get-note";
import { useGetNoteNames } from "../../hooks/query/use-get-note-name";
import { EditableNoteMetadataForm } from "../molecules/editable-note-metadata-form";
import { NoteKindInput } from "../molecules/note-kind-input";
import { NoteNameInput } from "../molecules/note-name-input";
import { NoteSelect } from "../molecules/note-select";

type Props = {
    defaultNoteId?: NoteId,
    onUpdated?: (note: AnyNote) => unknown;
}

export function NoteUpdater({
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
    const getNames = useGetNoteNames();

    const [newName, setNewName] = useState<string>(originalNote.name.value);
    const [newKind, setNewKind] = useState<NoteKind>(originalNote.kind);
    const [newMetadata, setNewMetadata] = useState<AllAnyNoteMetadata>({});

    const [contextNameOptions, setContextNameOptions] = useState<readonly string[]>(
        getNames(originalNote.belongsTo).value
    );

    const update = async () => {
        try {
            const newNoteName = NoteName.from(newName);
            await updateNote({
                originalNote,
                newKind,
                newName: newNoteName,
                newMetadata
            });
        } catch (e) {
            UiUtilsFacades.alertError(e);
        }
    };

    return <>
        <NoteKindInput
            kind={newKind}
            onChange={setNewKind}
            originalNote={originalNote}
        />
        {newKind !== originalNote.kind && <>
            <NoteNameInput
                name={newName}
                onChange={setNewName}
                originalNote={originalNote}
                contextNameOptions={contextNameOptions}
            />
            <EditableNoteMetadataForm
                noteKind={newKind}
                originalNote={originalNote}
                metadata={newMetadata}
                onChange={setNewMetadata}
                onContextNameOptionsChange={setContextNameOptions}
            />

            <Divider />

            <Button
                variant="primary"
                onClick={update}
                loading={isProcessing}
            >
                Update!!
            </Button>
        </>}
    </>
}