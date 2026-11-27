
import { useState } from "react"
import { NoteSrc } from "../../../../../app/orbiz-resolver.types"
import { AnyNoteSemanticOutlinksKey, anyNoteSemanticOutlinksKeys } from "../../../../../domain/note"
import { Button } from "../../../../shared/components/atoms/button"
import { Divider } from "../../../../shared/components/atoms/divider"
import { Header } from "../../../../shared/components/atoms/header"
import { HStack, VStack } from "../../../../shared/components/atoms/stack"
import { Text } from "../../../../shared/components/atoms/text"
import { Field } from "../../../../shared/components/molecules/field"
import { InlineField } from "../../../../shared/components/molecules/inline-field"
import { SegmentedControl } from "../../../../shared/components/molecules/segmented-control"
import { DRecordLink } from "../../../d-record/components/molecules/d-record-link"
import { NoteDueAtField } from "../../../d-record/components/molecules/note-due-at-field"
import { NoteEntryModifiedAtField } from "../../../d-record/components/molecules/note-entry-modified-at-field"
import { NoteResolvedAtField } from "../../../d-record/components/molecules/note-resolved-at-field"
import { NoteStartedAtField } from "../../../d-record/components/molecules/note-started-at-field"
import { NoteKindField } from "../../../note/components/molecules/note-kind-field"
import { NoteLink } from "../../../note/components/molecules/note-link"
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

    const findNote = useFindNote();
    const note = findNote(src);

    if (!note) return <Text variant="error">Not found note: {src.toString()}</Text>

    const [treeLinkKey, setTreeLinkKey] = useState("belongsTo");
    const [treeDirection, setTreeDirection] = useState("inlink");

    return (
        <VStack gap={2}>
            <Field label="name" labelSize="lg">
                <NoteLink noteId={note.id} />
            </Field>

            <HStack>
                create link-note:
                <Button onClick={() => createInlinkNote(note)}>inlink</Button>
                <Button onClick={() => createOutlinkNote(note)}>outlink</Button>
            </HStack>
            <NoteUnsemanticOutlinksField note={note} />

            <Divider />

            <NoteKindField
                note={note}
            />

            <NoteTagsField note={note} />

            <NoteWeightField note={note} />
            <NotePriorityField note={note} />

            <Divider />

            <Field label="dates" labelSize="lg">
                <InlineField label="createdAt:">
                    <DRecordLink src={note.createdAt} />
                </InlineField>

                <NoteEntryModifiedAtField note={note} />
                <NoteStartedAtField note={note} />
                <NoteDueAtField note={note} />
                <NoteResolvedAtField note={note} />
            </Field>

            <Divider />

            <Header level={1} noMargin>semantic outlinks</Header>
            {/* <Field label="semantic outlinks" labelSize="lg"> */}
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
            {/* </Field> */}

            <Header level={1} noMargin>semantic inlinks</Header>
            {/* <Field label="semantic inlinks" labelSize="lg"> */}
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
            {/* </Field> */}

            <Divider />

            {/* <Field label="semantic link tree" labelSize="lg"> */}
            <Header level={1} noMargin>semantic link tree</Header>
            <SegmentedControl
                options={anyNoteSemanticOutlinksKeys.map(key => ({ label: key, value: key }))}
                value={treeLinkKey}
                onChange={setTreeLinkKey}
            />
            <SegmentedControl
                options={["inlink", "outlink"].map(key => ({ label: key, value: key }))}
                value={treeDirection}
                onChange={setTreeDirection}
            />

            <NoteSemanticLinkTreeField
                noteId={note.id}
                linkKey={treeLinkKey as AnyNoteSemanticOutlinksKey}
                direction={treeDirection as "inlink" | "outlink"}
            />
            {/* </Field> */}
        </VStack>
    )
}