import { ReactNode, useState } from "react";
import { Fragment } from "react/jsx-runtime";
import { AnyNoteDS, NoteCollection, NoteKind } from "../../../../../domain/note";
import { HStack } from "../../../../shared/components/atoms/stack";
import { Text } from "../../../../shared/components/atoms/text";
import { Toggle } from "../../../../shared/components/atoms/toggle";
import { Field } from "../../../../shared/components/molecules/field";
import { NoteLink } from "./note-link";
import { NoteList } from "./note-list";

type Props = {
    label: string,
    notes: NoteCollection,
    displayKinds?: NoteKind[]
}

const RESOLVED_NOTE_KINDS = ["task", "schedule", "notice", "memo", "faq"];

export function NoteListByKindField({
    label,
    notes,
    displayKinds = ["task", "schedule", "notice", "memo", "faq", "knowledge", "creatorium", "gallery"]
}: Props) {
    const notesByKind = notes ? AnyNoteDS.groupNotesByKind(notes) : undefined;

    if (notesByKind === undefined) return null;
    return (
        <Field label={label} labelSize="lg">
            {displayKinds.map(kind => renderNotes(notesByKind.get(kind), kind, label))}
        </Field>
    );
}

function renderNotes(notes: NoteCollection | undefined, kind: NoteKind, label: string): ReactNode {
    const render = RESOLVED_NOTE_KINDS.includes(kind)
        ? renderNoteListWithResolved
        : renderNoteList;

    return (
        <Fragment key={`${label}-${kind}`}>
            {render(notes, kind)}
        </Fragment>
    );
}


function renderNoteList(
    notes: NoteCollection | undefined,
    kind: NoteKind,
): ReactNode {
    if (notes === undefined || notes.isEmpty()) return null;
    return <Field label={kind}>
        <NoteList
            items={notes.value}
            render={note => <NoteLink noteId={note.id} />}
            style={{ "marginTop": 0 }}
        />
    </Field>
}

function renderNoteListWithResolved(
    notes: NoteCollection | undefined,
    kind: NoteKind,
) {
    const [includeResolved, setIncludeResolved] = useState(false);
    const filteredNotes = includeResolved ? notes : notes?.excludeResolved();

    if (notes === undefined || notes.isEmpty()) return null;
    return <Field label={<HStack gap={0}>
        <Text weight="bold">{kind}</Text>
        {"【"}
        <Toggle label="resolved" size="small" checked={includeResolved} onChange={setIncludeResolved} />
        {"】"}
    </HStack>}>
        <NoteList
            items={filteredNotes?.value ?? []}
            render={note => <NoteLink noteId={note.id} />}
            style={{ "marginTop": 0 }}
        />
    </Field>
}