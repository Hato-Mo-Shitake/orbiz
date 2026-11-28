
import { NoteSrc } from "../../../../../app/orbiz-resolver.types"
import { useOpenNoteMetadataUpdaterModal } from "../../../../modal/note-metadata-updater-modal"
import { useOpenNoteUpdaterModal } from "../../../../modal/note-updater-modal"
import { Badge } from "../../../../shared/components/atoms/badge"
import { Divider } from "../../../../shared/components/atoms/divider"
import { Icon } from "../../../../shared/components/atoms/icon"
import { HStack, VStack } from "../../../../shared/components/atoms/stack"
import { Text } from "../../../../shared/components/atoms/text"
import { NoteCoreDateField } from "../../../d-record/components/molecules/note-core-date-field"
import { NoteTermDateField } from "../../../d-record/components/molecules/note-term-date-field"
import { NoteNameField } from "../../../note/components/molecules/note-name-field"
import { NotePriorityField } from "../../../note/components/molecules/note-priority-field"
import { NoteSemanticInlinksField } from "../../../note/components/molecules/note-semantic-inlinks-field"
import { NoteSemanticLinkTreeField } from "../../../note/components/molecules/note-semantic-link-tree-field"
import { NoteSemanticOutlinksField } from "../../../note/components/molecules/note-semantic-outlinks-field"
import { NoteTagsField } from "../../../note/components/molecules/note-tags-field"
import { NoteTaskStatusField } from "../../../note/components/molecules/note-task-status-field"
import { NoteUnsemanticOutlinksField } from "../../../note/components/molecules/note-unsemantic-outlinks-field"
import { NoteWeightField } from "../../../note/components/molecules/note-weight-field"
import { useCreateInlinkNote } from "../../../note/hooks/command/use-create-inlink-note"
import { useCreateOutlinkNote } from "../../../note/hooks/command/use-create-outlink-note"
import { useFindNote } from "../../../note/hooks/query/use-get-note"
import { useNoteKind } from "../../../note/hooks/reactive/use-note-kind"

type Props = {
    src: NoteSrc,
}

export const NoteSideDisplay = ({
    src,
}: Props) => {
    const createOutlinkNote = useCreateOutlinkNote();
    const createInlinkNote = useCreateInlinkNote();
    const updateMetadata = useOpenNoteMetadataUpdaterModal();

    const openNoteUpdater = useOpenNoteUpdaterModal();

    const findNote = useFindNote();
    const initialLoadedNote = findNote(src);
    const noteKind = initialLoadedNote ? useNoteKind(initialLoadedNote) : undefined;

    if (!initialLoadedNote) return <Text variant="error">Not found note: {src.toString()}</Text>
    return (
        <VStack gap={1}>
            <NoteCoreDateField note={initialLoadedNote} />
            <NoteTaskStatusField note={initialLoadedNote} />
            <NoteTermDateField note={initialLoadedNote} />
            <NoteNameField note={initialLoadedNote} />
            <HStack >
                <Icon name="info" onClick={() => {
                    updateMetadata({ defaultNoteId: initialLoadedNote.id })
                }} />
                {/* <NoteKindField note={initialLoadedNote} /> */}
                <Badge
                    label={noteKind ?? "Undefined note kind"}
                    onClick={() => openNoteUpdater({
                        defaultNoteId: initialLoadedNote.id
                    })}
                />
                <NoteWeightField note={initialLoadedNote} />
                <NotePriorityField note={initialLoadedNote} />
            </HStack>

            <NoteTagsField note={initialLoadedNote} />

            <Divider />

            <NoteUnsemanticOutlinksField note={initialLoadedNote} />

            <HStack>
                {/* <Text size="h1" weight="bold">semantic outlinks</Text> */}
                <Icon
                    name="book-up"
                />
                <Text weight="bold" size="h1">Link</Text>
                <Icon
                    name="square-pen"
                    onClick={() => createOutlinkNote(initialLoadedNote.id, noteKind)}
                />
            </HStack>
            <VStack gap={3} style={{ marginBottom: "1rem" }}>
                <NoteSemanticOutlinksField
                    note={initialLoadedNote}
                    linkKey="belongsTo"
                />
                <NoteSemanticOutlinksField
                    note={initialLoadedNote}
                    linkKey="references"
                />
                <NoteSemanticOutlinksField
                    note={initialLoadedNote}
                    linkKey="creators"
                />
            </VStack>

            <HStack>
                <Icon
                    name="book-down"
                />
                <Text weight="bold" size="h1">Link</Text>
                <Icon
                    name="square-pen"
                    onClick={() => createInlinkNote(initialLoadedNote.id, noteKind)}
                />
            </HStack>

            <VStack gap={3}>
                <NoteSemanticInlinksField
                    noteId={initialLoadedNote.id}
                    linkKey="belongsTo"
                />
                <NoteSemanticInlinksField
                    noteId={initialLoadedNote.id}
                    linkKey="references"
                />
                <NoteSemanticInlinksField
                    noteId={initialLoadedNote.id}
                    linkKey="creators"
                />
            </VStack>

            <Divider />

            <NoteSemanticLinkTreeField
                noteId={initialLoadedNote.id}
            />
        </VStack>
    )
}