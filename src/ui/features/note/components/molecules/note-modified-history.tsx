import { Header } from "../../../../shared/components/atoms/header";
import { VStack } from "../../../../shared/components/atoms/stack";
import { List } from "../../../../shared/components/molecules/list";
import { useNoteModifiedHistory } from "../../hooks/reactive/use-note-modified-history";
import { NoteLink } from "./note-link";

export function NoteModifiedHistory({ onClose }: { onClose?: () => void }) {
    const history = useNoteModifiedHistory();

    return (
        <VStack>
            <Header level={2}>Note Modified History</Header>
            <List
                list={history.toArray()}
                renderNode={(id) => <NoteLink noteId={id} onOpened={onClose} />}
            >
            </List>
        </VStack>
    )
}