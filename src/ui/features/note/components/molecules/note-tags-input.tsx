import { AnyNote, NoteTagList } from "../../../../../domain/note";
import { Field } from "../../../../shared/components/molecules/field";
import { labelWithChanged } from "../../../../shared/components/molecules/label-with-changed";
import { NoteTagMultiSelect } from "./note-tag-multi-select";

export function NoteTagsInput({
    originalNote, tags, onChange
}: {
    originalNote?: AnyNote,
    tags?: NoteTagList,
    onChange: (tags: NoteTagList) => unknown,
}) {
    const isChanged = originalNote !== undefined && !tags?.equals(originalNote.tags);

    return <Field label={labelWithChanged("tags", isChanged)} >
        <NoteTagMultiSelect
            tags={tags}
            onChange={onChange}
            allowAddNew
        />
    </Field>
}