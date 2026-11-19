import { AnyNote, AnyNoteDS, isMyNoteKind, NoteKind, NoteWeight } from "../../../../../domain/note";
import { Field } from "../../../../shared/components/molecules/field";
import { labelWithChanged } from "../../../../shared/components/molecules/label-with-changed";
import { NoteWightSelect } from "./note-weight-select";

export function NoteWeightInput({
    noteKind, originalNote, weight, onChange
}: {
    noteKind: NoteKind,
    originalNote?: AnyNote,
    weight?: NoteWeight,
    onChange: (weight: NoteWeight) => unknown,
}) {
    const isChanged = originalNote !== undefined
        && AnyNoteDS.hasWeight(originalNote)
        && !weight?.equals(originalNote.weight);
    return (<>
        {isMyNoteKind(noteKind) && <Field label={labelWithChanged("weight", isChanged)}>
            <NoteWightSelect
                weight={weight}
                onChange={onChange}
            />
        </Field>}
    </>
    )
}