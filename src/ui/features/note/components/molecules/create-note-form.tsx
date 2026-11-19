import { useState } from "react";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { AllAnyNoteMetadata, NewAnyNoteParams, NoteKind, NoteName } from "../../../../../domain/note";
import { Button } from "../../../../shared/components/atoms/button";
import { Divider } from "../../../../shared/components/atoms/divider";
import { VStack } from "../../../../shared/components/atoms/stack";
import { useCreateCreateNoteRequest } from "../../hooks/command/use-create-create-note-request";
import { DefaultNoteCreatorParams } from "../organism/note-creator.types";
import { EditableNoteMetadataForm } from "./editable-note-metadata-form";
import { NoteKindInput } from "./note-kind-input";
import { NoteNameInput } from "./note-name-input";

type Props = {
    onCreate: (noteParams: NewAnyNoteParams) => Promise<void>;
    isProcessing?: boolean,
    defaultParams?: DefaultNoteCreatorParams,
}

export const CreateNoteForm = ({
    onCreate,
    isProcessing,
    defaultParams,
}: Props) => {
    const [name, setName] = useState<NoteName | undefined>(() => defaultParams?.name || undefined)
    const [kind, setKind] = useState<NoteKind>(() => defaultParams?.kind || "knowledge");

    const [metadata, setMetadata] = useState<AllAnyNoteMetadata>({
        ...defaultParams,
    });

    const createCreateNoteRequest = useCreateCreateNoteRequest();

    const handleCreate = async () => {
        try {
            if (name === undefined) {
                UiUtilsFacades.alert("Note name is empty.");
                return;
            }

            const request = createCreateNoteRequest({
                name,
                kind,
                metadata
            });

            await onCreate(request);
        } catch (e) {
            if (e instanceof Error) {
                UiUtilsFacades.alert(e.message);
            } else {
                UiUtilsFacades.alert("unknown error in handleCreate");
            }
        }
    }

    return (
        <VStack gap={8}>
            <NoteNameInput
                name={name}
                onChange={setName}
                contextNameOptions={metadata?.belongsTo?.value || []}
            />

            <NoteKindInput
                kind={kind}
                onChange={setKind}
            />

            <EditableNoteMetadataForm
                noteKind={kind}
                metadata={metadata}
                onChange={setMetadata}
            />

            <Divider />

            <Button
                variant="primary"
                onClick={handleCreate}
                loading={isProcessing}
            >
                Create New!!
            </Button>
        </VStack>
    );
};