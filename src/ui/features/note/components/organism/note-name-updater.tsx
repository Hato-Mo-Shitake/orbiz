import { useState } from "react";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { AnyNote, NoteId, NoteName } from "../../../../../domain/note";
import { Button } from "../../../../shared/components/atoms/button";
import { Divider } from "../../../../shared/components/atoms/divider";
import { VStack } from "../../../../shared/components/atoms/stack";
import { Text } from "../../../../shared/components/atoms/text";
import { Field } from "../../../../shared/components/molecules/field";
import { useUpdateNoteName } from "../../hooks/command/use-update-note";
import { useGetLatestActiveNoteId } from "../../hooks/query/use-get-latest-active-note-id";
import { useFindNote } from "../../hooks/query/use-get-note";
import { useGetNoteNames } from "../../hooks/query/use-get-note-name";
import { NoteNameInput } from "../molecules/note-name-input";
import { NoteSelect } from "../molecules/note-select";

type Props = {
    defaultNoteId?: NoteId,
    onUpdated?: (note: AnyNote) => unknown;
}

export function NoteNameUpdater({
    defaultNoteId,
    onUpdated,
}: Props) {
    const getNames = useGetNoteNames();
    const getLatestActiveNoteId = useGetLatestActiveNoteId();
    const findNote = useFindNote();

    const [originalNote, setOriginalNote] = useState<AnyNote | undefined>(() => {
        return (defaultNoteId ?? getLatestActiveNoteId()) ? findNote(defaultNoteId) : undefined
    });

    const [newName, setNewName] = useState<NoteName | undefined>(originalNote?.name);
    const [isProcessing, setIsProcessing] = useState(false);

    const updateNoteName = useUpdateNoteName(
        onUpdated,
        setIsProcessing
    );

    const handleUpdate = async () => {
        if (!originalNote) {
            UiUtilsFacades.alert("note to update is empty.");
            return;
        }
        if (newName === undefined) {
            UiUtilsFacades.alert("new name is empty.");
            return;
        }

        await updateNoteName(
            originalNote.id,
            newName,
        );
    }

    return (<VStack gap={6}>
        <Field label="update note" labelSize="lg">
            <NoteSelect
                note={originalNote}
                onChange={setOriginalNote}
            />
            {originalNote && <Text weight="bold" variant="accent" size="lg">
                update to 【{originalNote.name.value}】
            </Text>}
        </Field>

        <Divider />

        {originalNote && <>
            <NoteNameInput
                name={newName}
                originalNote={originalNote}
                onChange={setNewName}
                contextNameOptions={getNames(originalNote.belongsTo).value}
            />

            <Divider />

            <Button
                variant="primary"
                onClick={handleUpdate}
                loading={isProcessing}
            >
                Update!!
            </Button>
        </>}
    </VStack>)
}