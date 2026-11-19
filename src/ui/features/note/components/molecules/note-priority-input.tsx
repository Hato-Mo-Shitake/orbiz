import { AnyNote, AnyNoteDS, isBoardNoteKind, NoteKind, NotePriority } from "../../../../../domain/note";
import { Field } from "../../../../shared/components/molecules/field";
import { labelWithChanged } from "../../../../shared/components/molecules/label-with-changed";
import { NotePrioritySelect } from "./note-priority-select";

export function NotePriorityInput({
    noteKind, originalNote, priority, onChange
}: {
    noteKind: NoteKind,
    originalNote?: AnyNote,
    priority?: NotePriority,
    onChange: (priority: NotePriority) => unknown,
}) {
    const isChanged = originalNote !== undefined
        && AnyNoteDS.hasPriority(originalNote)
        && !priority?.equals(originalNote.priority);
    return (<>
        {isBoardNoteKind(noteKind) && <Field label={labelWithChanged("priority", isChanged)}>
            <NotePrioritySelect
                priority={priority}
                onChange={onChange}
            />
        </Field>}
    </>
    )
}