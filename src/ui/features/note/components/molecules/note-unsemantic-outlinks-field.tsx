import { AnyNote, AnyNoteSemanticOutlinksKey, NoteId, noteSemanticOutlinkKeysMap } from "../../../../../domain/note";
import { useOpenSelectInputModal } from "../../../../modal/select-input-modal";
import { Pill } from "../../../../shared/components/atoms/pill";
import { HStack } from "../../../../shared/components/atoms/stack";
import { Field } from "../../../../shared/components/molecules/field";
import { useAddNoteOutlink } from "../../hooks/command/use-add-note-outlink";
import { useNoteUnsemanticOutlinks } from "../../hooks/reactive/use-note-unsemantic-outlinks";

export function NoteUnsemanticOutlinksField({ note }: { note: AnyNote }) {
    const unsemanticOutlinks = useNoteUnsemanticOutlinks(note.id);
    const addOutlink = useAddNoteOutlink();
    const openModal = useOpenSelectInputModal();
    const handleSemantic = async (id: NoteId) => {
        // TODO: SelectInputじゃなくて、普通にボタンを並べた専用のモーダル作った方がいいかも。
        const linkKey = await openModal({
            title: "Select inlink key",
            options: noteSemanticOutlinkKeysMap[note.kind].map(k => ({ label: k, value: k })),
        });
        if (linkKey === undefined) {
            return;
        }

        await addOutlink({
            noteId: note.id,
            key: (linkKey as AnyNoteSemanticOutlinksKey),
            addId: id,
        });
    }

    return (
        <>{unsemanticOutlinks?.isNotEmpty() && <Field label="unsemantic outlinks" labelSize="lg" style={{ marginBottom: "1rem" }}>
            <HStack gap={0.5} wrap>
                {unsemanticOutlinks.value.map(n => (
                    <Pill
                        key={n.id.toString()}
                        label={n.name.value}
                        onClick={() => handleSemantic(n.id)}
                        variant="accent"
                    />
                ))}
            </HStack>
        </Field>} </>
    )
}