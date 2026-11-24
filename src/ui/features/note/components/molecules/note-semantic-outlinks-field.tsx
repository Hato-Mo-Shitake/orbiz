import { AnyNote, AnyNoteSemanticOutlinksKey } from "../../../../../domain/note";
import { Button } from "../../../../shared/components/atoms/button";
import { HStack } from "../../../../shared/components/atoms/stack";
import { Field } from "../../../../shared/components/molecules/field";
import { List } from "../../../../shared/components/molecules/list";
import { FileLink } from "../../../app/components/molecules/file-link";
import { useNoteSemanticOutlinks } from "../../hooks/reactive/use-note-semantic-outlinks";
import { useFilterNotes } from "../../hooks/use-filter-notes";

type Props = {
    note: AnyNote,
    linkKey: AnyNoteSemanticOutlinksKey,
}

export function NoteSemanticOutlinksField({
    note, linkKey
}: Props) {
    const originalNotes = useNoteSemanticOutlinks(note, linkKey);
    const { filteredNotes, openModalAndHandleFilter } = useFilterNotes(originalNotes);

    if (originalNotes === undefined || originalNotes.isEmpty()) return null;

    return <Field label={<HStack>
        {linkKey} <Button onClick={openModalAndHandleFilter}>filter</Button>
    </HStack>
    }>{
            filteredNotes && <List
                list={filteredNotes.value}
                renderNode={note => <FileLink
                    label={note.name.value}
                    path={note.path.value}
                />}
            />
        }
    </Field>
}