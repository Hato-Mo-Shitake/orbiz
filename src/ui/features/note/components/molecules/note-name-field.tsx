import { AnyNote } from "../../../../../domain/note";
import { useOpenNoteNameUpdaterModal } from "../../../../modal/note-name-updater-modal";
import { Text } from "../../../../shared/components/atoms/text";
import { useNoteName } from "../../hooks/reactive/use-note-name";

export function NoteNameField({ note }: { note: AnyNote }) {
    const name = useNoteName(note);
    const openNameUpdater = useOpenNoteNameUpdaterModal();

    if (name === undefined) {
        return <Text size="lg" weight="bold" variant="error">
            Not found name
        </Text>
    }

    return <Text size="lg" weight="bold" onClick={() => {
        openNameUpdater({
            defaultNoteId: note.id
        });
    }}>
        {name.value}
    </Text>
}