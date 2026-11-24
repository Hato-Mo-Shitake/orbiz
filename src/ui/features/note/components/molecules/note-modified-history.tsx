import { List } from "../../../../shared/components/molecules/list";
import { useNoteModifiedHistory } from "../../hooks/reactive/use-note-modified-history";
import { NoteLink } from "./note-link";

export function NoteModifiedHistory({ onClose }: { onClose?: () => void }) {
    const history = useNoteModifiedHistory();

    return (
        <List
            list={history.toArray()}
            renderNode={(id) => <NoteLink noteId={id} onOpened={onClose} />}
        >
        </List>
    )
}