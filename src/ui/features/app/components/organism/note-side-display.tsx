
import { NoteSrc } from "../../../../../app/orbiz-resolver.types"
import { useOpenNoteMetadataUpdaterModal } from "../../../../modal/note-metadata-updater-modal"
import { Divider } from "../../../../shared/components/atoms/divider"
import { Icon } from "../../../../shared/components/atoms/icon"
import { HStack, VStack } from "../../../../shared/components/atoms/stack"
import { Text } from "../../../../shared/components/atoms/text"
import { NoteCoreDateField } from "../../../d-record/components/molecules/note-core-date-field"
import { NoteTermDateField } from "../../../d-record/components/molecules/note-term-date-field"
import { NoteKindField } from "../../../note/components/molecules/note-kind-field"
import { NoteNameField } from "../../../note/components/molecules/note-name-field"
import { NotePriorityField } from "../../../note/components/molecules/note-priority-field"
import { NoteSemanticInlinksField } from "../../../note/components/molecules/note-semantic-inlinks-field"
import { NoteSemanticLinkTreeField } from "../../../note/components/molecules/note-semantic-link-tree-field"
import { NoteSemanticOutlinksField } from "../../../note/components/molecules/note-semantic-outlinks-field"
import { NoteTagsField } from "../../../note/components/molecules/note-tags-field"
import { NoteUnsemanticOutlinksField } from "../../../note/components/molecules/note-unsemantic-outlinks-field"
import { NoteWeightField } from "../../../note/components/molecules/note-weight-field"
import { useCreateInlinkNote } from "../../../note/hooks/command/use-create-inlink-note"
import { useCreateOutlinkNote } from "../../../note/hooks/command/use-create-outlink-note"
import { useFindNote } from "../../../note/hooks/query/use-get-note"

type Props = {
    src: NoteSrc,
}

export const NoteSideDisplay = ({
    src,
}: Props) => {
    const createOutlinkNote = useCreateOutlinkNote();
    const createInlinkNote = useCreateInlinkNote();
    const updateMetadata = useOpenNoteMetadataUpdaterModal();

    const findNote = useFindNote();
    const note = findNote(src);

    if (!note) return <Text variant="error">Not found note: {src.toString()}</Text>


    return (
        <VStack gap={1}>
            <NoteCoreDateField note={note} />
            <NoteTermDateField note={note} />
            <NoteNameField note={note} />
            <HStack >
                <Icon name="info" onClick={() => {
                    updateMetadata({ defaultNoteId: note.id })
                }} />
                <NoteKindField note={note} />
                <NoteWeightField note={note} />
                <NotePriorityField note={note} />
            </HStack>

            <NoteTagsField note={note} />

            <Divider />

            <NoteUnsemanticOutlinksField note={note} />

            <HStack>
                <Text size="h1" weight="bold">semantic outlinks</Text>
                <Icon
                    name="square-pen"
                    onClick={() => createOutlinkNote(note)}
                />
            </HStack>
            <VStack gap={3}>
                <NoteSemanticOutlinksField
                    note={note}
                    linkKey="belongsTo"
                />
                <NoteSemanticOutlinksField
                    note={note}
                    linkKey="references"
                />
                <NoteSemanticOutlinksField
                    note={note}
                    linkKey="creators"
                />
            </VStack>

            <HStack>
                <Text size="h1" weight="bold">semantic inlinks</Text>
                <Icon
                    name="square-pen"
                    onClick={() => createInlinkNote(note)}
                />
            </HStack>

            <VStack gap={3}>
                <NoteSemanticInlinksField
                    noteId={note.id}
                    linkKey="belongsTo"
                />
                <NoteSemanticInlinksField
                    noteId={note.id}
                    linkKey="references"
                />
                <NoteSemanticInlinksField
                    noteId={note.id}
                    linkKey="creators"
                />
            </VStack>

            <Divider />

            <NoteSemanticLinkTreeField
                noteId={note.id}
            />
        </VStack>
    )
}