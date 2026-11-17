import { useState } from "react";
import { AnyNote, AnyNoteSemanticDateRecord, noteDatesKeysMap, NoteId, NotePriority, NoteWeight } from "../../../../../domain/note";
import { Button } from "../../../../shared/components/atoms/button";
import { Divider } from "../../../../shared/components/atoms/divider";
import { Pill } from "../../../../shared/components/atoms/pill";
import { HStack, VStack } from "../../../../shared/components/atoms/stack";
import { Text } from "../../../../shared/components/atoms/text";
import { Field } from "../../../../shared/components/molecules/field";
import { useUpdateNoteMetadata } from "../../hooks/command/use-update-note";
import { useGetLatestActiveNoteId } from "../../hooks/query/use-get-latest-active-note-id";
import { useFindNote } from "../../hooks/query/use-get-note";
import { useFindNoteIdByName, useGetNoteIdsByName } from "../../hooks/query/use-get-note-id-by-name";
import { useExtractNoteSemanticDateRecord, useExtractNoteSemanticOutlinkNamesRecord } from "../../hooks/use-extract-from-note";
import { NoteNameSuggestInput } from "../molecules/note-name-suggest-input";
import { NotePrioritySelect } from "../molecules/note-priority-select";
import { NoteSemanticDatesInput } from "../molecules/note-semantic-dates-input";
import { NoteSemanticOutlinksSelect } from "../molecules/note-semantic-outlinks-select";
import { NoteTagMultiSelect } from "../molecules/note-tag-multi-select";
import { NoteWightSelect } from "../molecules/note-weight-select";
import { AnyNoteSemanticOutlinkNamesRecord } from "../note.types";


type Props = {
    defaultNoteId?: NoteId,
    onUpdated?: (note: AnyNote) => unknown;
}

export function NoteMetadataUpdater({
    defaultNoteId,
    onUpdated
}: Props) {
    const getLatestActiveNoteId = useGetLatestActiveNoteId();
    const findIdByName = useFindNoteIdByName();
    const findNote = useFindNote();

    const [originalNoteId, setOriginalNoteId] = useState(
        () => defaultNoteId ?? getLatestActiveNoteId(),
    );

    const originalNote = originalNoteId ? findNote(originalNoteId) : undefined;

    const extractOutlinks = useExtractNoteSemanticOutlinkNamesRecord();
    const extractDates = useExtractNoteSemanticDateRecord();

    const originalOutlinks = extractOutlinks(originalNote);
    const originalDates = extractDates(originalNote);

    return (
        <VStack gap={8}>
            <Field label="update note" labelSize="lg">
                <NoteNameSuggestInput
                    onSelect={name => setOriginalNoteId(findIdByName(name))}
                />
                <Text weight="bold" variant="accent">
                    update to 【{originalNote?.name.value ?? "null"}】
                </Text>
            </Field>

            <Divider />

            {originalNote && (
                <NoteMetadataForm
                    key={`${originalNote.id.toString()}:${originalNote.entryVersion}`}
                    originalNote={originalNote}
                    originalOutlinks={originalOutlinks}
                    originalDates={originalDates}
                    onUpdated={onUpdated}
                />
            )}
        </VStack>
    );
}

function getLabelWithChanged(label: string, changed: boolean) {
    return <HStack>
        <Text weight="bold" size="lg">{label}</Text>
        {changed && <Pill label="changed" variant="accent" />}
    </HStack>
}


type NoteMetadataFormProps = {
    originalNote: AnyNote;
    originalOutlinks: AnyNoteSemanticOutlinkNamesRecord;
    originalDates: AnyNoteSemanticDateRecord;
    onUpdated?: (note: AnyNote) => void;
};

function NoteMetadataForm({
    originalNote,
    originalOutlinks,
    originalDates,
    onUpdated,
}: NoteMetadataFormProps) {
    const getIdsByName = useGetNoteIdsByName();

    const [tags, setTags] = useState(() => originalNote.tags);
    const [outlinks, setOutlinks] = useState(() => originalOutlinks);
    const [dates, setDates] = useState(() => originalDates);

    const [weight, setWeight] = useState(() =>
        "weight" in originalNote ? originalNote.weight : NoteWeight.from("standard"),
    );
    const [priority, setPriority] = useState(() =>
        "priority" in originalNote ? originalNote.priority : NotePriority.from("normal"),
    );

    const [isProcessing, setIsProcessing] = useState(false);
    const updateNote = useUpdateNoteMetadata(onUpdated, setIsProcessing);

    const update = async () => {
        await updateNote(originalNote, {
            tags,

            belongsTo: getIdsByName(outlinks.belongsTo),
            references: getIdsByName(outlinks.references),
            creators: getIdsByName(outlinks.creators),

            resolvedAt: dates.resolvedAt,
            startedAt: dates.startedAt,
            dueAt: dates.dueAt,

            weight,
            priority,
        });
    };

    return <>
        <Field label={getLabelWithChanged(
            "tags",
            !tags.equals(originalNote.tags)
        )}>
            <NoteTagMultiSelect
                tags={tags}
                onChange={setTags}
                allowAddNew={true}
            />
        </Field>
        {("weight" in originalNote) && <>
            <Field label={getLabelWithChanged(
                "weight",
                !weight.equals(originalNote.weight)
            )} labelSize="lg">
                <NoteWightSelect
                    weight={weight}
                    onChange={setWeight}
                />
            </Field>
        </>}

        {("priority" in originalNote) && <>
            <Field label={getLabelWithChanged(
                "priority",
                !priority.equals(originalNote.priority)
            )} labelSize="lg">
                <NotePrioritySelect
                    priority={priority}
                    onChange={setPriority}
                />
            </Field>
        </>}

        <Divider />

        {noteDatesKeysMap[originalNote.kind].length > 2 &&
            <Field label="dates" labelSize="lg">
                <NoteSemanticDatesInput
                    kind={originalNote.kind}
                    dates={dates}
                    onChange={setDates}
                    originalDates={originalDates}
                />
            </Field>
        }

        <Field label="semantic outlinks" labelSize="lg">
            <NoteSemanticOutlinksSelect
                kind={originalNote.kind}
                inputKind={originalNote.kind}
                outlinks={outlinks}
                onChange={setOutlinks}
                originalOutlinks={originalOutlinks}
            />
        </Field>

        <Divider />

        <Button
            variant="primary"
            onClick={update}
            loading={isProcessing}
        >
            Update!!
        </Button>
    </>
}