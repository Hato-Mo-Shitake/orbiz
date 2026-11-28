import { AnyNote } from "../../../../../domain/note";
import { useOpenNoteMetadataUpdaterModal } from "../../../../modal/note-metadata-updater-modal";
import { Badge } from "../../../../shared/components/atoms/badge";
import { useNoteWeight } from "../../hooks/reactive/use-note-weight";

type Props = {
    note: AnyNote;
}

export function NoteWeightField({
    note
}: Props) {
    const weight = useNoteWeight(note);
    const openUpdaterModal = useOpenNoteMetadataUpdaterModal();

    if (!weight) return null;

    return <Badge
        label={weight.value}
        variant="outline"
        onClick={() => {
            openUpdaterModal({
                defaultNoteId: note.id
            })
        }}
    />
}


