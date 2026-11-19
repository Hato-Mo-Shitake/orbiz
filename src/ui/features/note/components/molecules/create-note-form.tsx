import { useState } from "react";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { AllAnyNoteMetadata, NewAnyNoteParams, NoteKind, NoteName, NotePriority, NoteWeight } from "../../../../../domain/note";
import { Button } from "../../../../shared/components/atoms/button";
import { Divider } from "../../../../shared/components/atoms/divider";
import { VStack } from "../../../../shared/components/atoms/stack";
import { useCreateCreateNoteRequest } from "../../hooks/command/use-create-create-note-request";
import { useGetNoteNames } from "../../hooks/query/use-get-note-name";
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
    const getNames = useGetNoteNames();
    const [name, setName] = useState<string>(() => defaultParams?.name?.value ?? "")
    const [kind, setKind] = useState<NoteKind>(() => defaultParams?.kind || "knowledge");

    const [metadata, setMetadata] = useState<AllAnyNoteMetadata>({
        weight: NoteWeight.from("standard"),
        priority: NotePriority.from("normal"),
        ...defaultParams,
    });

    const [contextNameOptions, setContextNameOptions] = useState<readonly string[]>(
        defaultParams?.belongsTo ? getNames(defaultParams.belongsTo).value : []
    );

    const createCreateNoteRequest = useCreateCreateNoteRequest();

    const handleCreate = async () => {
        try {
            const noteName = NoteName.from(name);
            const request = createCreateNoteRequest({
                name: noteName,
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
                contextNameOptions={contextNameOptions}
            />

            <NoteKindInput
                kind={kind}
                onChange={setKind}
            />

            <EditableNoteMetadataForm
                noteKind={kind}
                metadata={metadata}
                onChange={setMetadata}
                onContextNameOptionsChange={setContextNameOptions}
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