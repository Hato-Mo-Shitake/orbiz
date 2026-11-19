import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { AnyNote, NoteName } from "../../../../../domain/note";
import { useFindNote } from "../../hooks/query/use-get-note";
import { useFindNoteIdByName } from "../../hooks/query/use-get-note-id-by-name";
import { NoteNameSuggestInput } from "./note-name-suggest-input";

export function NoteSelect({
    note, onChange
}: {
    note?: AnyNote,
    onChange: (note: AnyNote | undefined) => unknown
}) {
    const findIdByName = useFindNoteIdByName();
    const findNote = useFindNote();
    const handleNote = (name: NoteName) => {
        const id = findIdByName(name);
        const note = findNote(id);
        if (note) {
            onChange(note);
        } else {
            UiUtilsFacades.alert(`Not found not: ${name.value}`);
            onChange(undefined);
        }
    }

    return <NoteNameSuggestInput
        value={note?.name.value}
        onSelect={handleNote}
        onMatch={handleNote}
    />
}