import { AnyNote, NoteKind } from "../../../../../domain/note";
import { Field } from "../../../../shared/components/molecules/field";
import { labelWithChanged } from "../../../../shared/components/molecules/label-with-changed";
import { NoteKindSelect } from "./note-kind-select";

export function NoteKindInput({
    originalNote, kind, onChange
}: {
    originalNote?: AnyNote,
    kind?: NoteKind,
    onChange: (kind: NoteKind) => unknown,
}) {
    const isChanged = originalNote !== undefined && originalNote.kind !== kind;
    return <Field label={labelWithChanged("kind", isChanged)} >
        <NoteKindSelect
            kind={kind}
            onChange={onChange}
        />
    </Field>
}