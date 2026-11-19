import { AnyNoteSemanticOutlinksKey, NoteKind, noteSemanticOutlinkKeysMap } from "../../../../../domain/note";
import { SegmentedControl } from "../../../../shared/components/molecules/segmented-control";

export function NoteSemanticLinkKeySelect({
    noteKind, linkKey, onChange
}: {
    noteKind: NoteKind,
    linkKey: AnyNoteSemanticOutlinksKey,
    onChange: (linkKey: AnyNoteSemanticOutlinksKey) => unknown
}) {
    const linkKeys = noteSemanticOutlinkKeysMap[noteKind];
    return <SegmentedControl
        options={linkKeys}
        value={linkKey}
        onChange={linkKey => onChange(linkKey as AnyNoteSemanticOutlinksKey)}
    />
}