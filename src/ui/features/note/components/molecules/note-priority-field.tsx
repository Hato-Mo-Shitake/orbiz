import { AnyNote } from "../../../../../domain/note";
import { useOpenNoteMetadataUpdaterModal } from "../../../../modal/note-metadata-updater-modal";
import { Badge } from "../../../../shared/components/atoms/badge";
import { useNotePriority } from "../../hooks/reactive/use-note-priority";

type Props = {
    note: AnyNote;
}

export function NotePriorityField({
    note
}: Props) {
    const priority = useNotePriority(note);
    const openUpdaterModal = useOpenNoteMetadataUpdaterModal();

    if (!priority) return null;
    return <Badge
        label={priority?.value}
        variant="outline"
        onClick={() => {
            openUpdaterModal({
                defaultNoteId: note.id
            })
        }}
    />
}


