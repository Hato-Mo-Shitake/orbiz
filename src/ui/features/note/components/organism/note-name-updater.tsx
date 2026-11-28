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

    const originalNoteId = defaultNoteId ?? getLatestActiveNoteId();
    const [originalNote, setOriginalNote] = useState<AnyNote | undefined>(() => {
        return originalNoteId ? findNote(originalNoteId) : undefined
    });

    const [newName, setNewName] = useState<string>(originalNote?.name.value ?? "");
    const [isProcessing, setIsProcessing] = useState(false);

    const updateNoteName = useUpdateNoteName(
        onUpdated,
        setIsProcessing
    );

    const handleUpdate = async () => {
        try {
            if (!originalNote) {
                UiUtilsFacades.alert("note to update is empty.");
                return;
            }
            const newNoteName = NoteName.from(newName);

            await updateNoteName(
                originalNote.id,
                newNoteName,
            );
        } catch (e) {
            UiUtilsFacades.alertError(e)
        }
    }

    return (<VStack gap={6}>
        <Field label="update note name" labelSize="lg">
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