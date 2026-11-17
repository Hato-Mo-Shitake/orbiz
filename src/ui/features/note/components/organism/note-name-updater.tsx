import { useEffect, useState } from "react";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { AnyNote, NoteId, NoteName } from "../../../../../domain/note";
import { Button } from "../../../../shared/components/atoms/button";
import { Divider } from "../../../../shared/components/atoms/divider";
import { Pill } from "../../../../shared/components/atoms/pill";
import { HStack, VStack } from "../../../../shared/components/atoms/stack";
import { Text } from "../../../../shared/components/atoms/text";
import { TextInput } from "../../../../shared/components/atoms/text-input";
import { Field } from "../../../../shared/components/molecules/field";
import { useUpdateNoteName } from "../../hooks/command/use-update-note";
import { useGetLatestActiveNoteId } from "../../hooks/query/use-get-latest-active-note-id";
import { useFindNote } from "../../hooks/query/use-get-note";
import { useFindNoteIdByName } from "../../hooks/query/use-get-note-id-by-name";
import { NoteNameSuggestInput } from "../molecules/note-name-suggest-input";

type Props = {
    defaultNoteId?: NoteId,
    onUpdated?: (note: AnyNote) => unknown;
}

export function NoteNameUpdater({
    defaultNoteId,
    onUpdated,
}: Props) {
    const findNoteIdByName = useFindNoteIdByName();
    const getLatestActiveNoteId = useGetLatestActiveNoteId();
    const findNote = useFindNote();

    const [updateNoteId, setUpdateNoteId] = useState<NoteId | undefined>(
        defaultNoteId ?? getLatestActiveNoteId()
    );
    const [originalNote, setOriginalNote] = useState<AnyNote | undefined>(undefined);

    const [name, setName] = useState("");
    // const [kind, setKind] = useState<NoteKind>("knowledge");

    // useStateの初期値セットは初回レンダリング時のみ評価されるため
    useEffect(() => {
        // getNoteは新しい異なる参照を返すため。
        const note = findNote(updateNoteId);
        setOriginalNote(note);
        if (note) {
            setName(note.name.value);
            // setKind(note.kind);
        }
    }, [updateNoteId, findNote]);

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

        const noteName = NoteName.tryFrom(name);
        if (!noteName) {
            UiUtilsFacades.alert(`invalid note name, name: ${name}`);
            return;
        }

        await updateNoteName(
            originalNote.id,
            noteName,
        );
    }

    return (<VStack gap={6}>
        <Field label="update note" labelSize="lg">
            <NoteNameSuggestInput
                onSelect={(name) => {
                    const id = findNoteIdByName(name);
                    setUpdateNoteId(id);
                }}
            />
            <Text weight="bold" variant="accent">update to 【{originalNote?.name.value || "null"}】</Text>
        </Field>

        <Divider />

        {originalNote && <>
            <Field label={getLabelWithChanged("new name", originalNote.name.value !== name)}>
                <TextInput
                    value={name}
                    onChange={setName}
                />
            </Field>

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

function getLabelWithChanged(label: string, changed: boolean) {
    return <HStack>
        <Text weight="bold" size="lg">{label}</Text>
        {changed && <Pill label="changed" variant="accent" />}
    </HStack>
}