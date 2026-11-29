import { AnyNoteSemanticOutlinksKey, NoteKind, noteSemanticOutlinkKeysMap } from "../../../../../domain/note";
import { SegmentedControl } from "../../../../shared/components/molecules/segmented-control";
import { noteSemanticLinkLabelMap } from "../note.const";

export function NoteSemanticLinkKeySelect({
    noteKind, linkKey, onChange
}: {
    noteKind: NoteKind,
    linkKey: AnyNoteSemanticOutlinksKey,
    onChange: (linkKey: AnyNoteSemanticOutlinksKey) => unknown
}) {
    const linkKeys = noteSemanticOutlinkKeysMap[noteKind];
    return <SegmentedControl
        options={linkKeys.map(key => ({ value: key, label: noteSemanticLinkLabelMap["outlink"][key] }))}
        value={linkKey}
        onChange={linkKey => onChange(linkKey as AnyNoteSemanticOutlinksKey)}
    />
}