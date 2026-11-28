import { AnyNote } from "../../../../../domain/note";
import { Icon } from "../../../../shared/components/atoms/icon";
import { HStack } from "../../../../shared/components/atoms/stack";
import { Text } from "../../../../shared/components/atoms/text";
import { useNoteEntryModifiedAt } from "../../../note/hooks/reactive/use-note-date-attr";
import { DRecordLink } from "./d-record-link";

type Props = {
    note: AnyNote,
}

export function NoteCoreDateField({ note }: Props) {
    const entryModifiedAt = useNoteEntryModifiedAt(note);

    return <HStack style={{ marginBottom: "1rem" }}>
        <Icon
            name="cake"
        />
        <DRecordLink src={note.createdAt} />
        <Icon
            name="database"
        />
        {entryModifiedAt ? <DRecordLink src={entryModifiedAt} /> : <Text>null</Text>}
    </HStack>
}