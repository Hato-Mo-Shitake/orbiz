import { AnyNote } from "../../../../../domain/note";
import { Text } from "../../../../shared/components/atoms/text";
import { InlineField } from "../../../../shared/components/molecules/inline-field";
import { useNoteEntryModifiedAt } from "../../../note/hooks/reactive/use-note-date-attr";
import { DRecordLink } from "./d-record-link";

type Props = {
    note: AnyNote,
}

export function NoteEntryModifiedAtField({ note }: Props) {
    const date = useNoteEntryModifiedAt(note);

    if (date === undefined) return null;

    return <InlineField label="entryModifiedAt: ">
        {date ? <DRecordLink src={date} /> : <Text>null</Text>}
    </InlineField>
}