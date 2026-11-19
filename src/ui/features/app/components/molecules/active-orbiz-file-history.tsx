import { NoteId } from "../../../../../domain/note";
import { DRecordId } from "../../../../../domain/note-sub/d-record";
import { Header } from "../../../../shared/components/atoms/header";
import { VStack } from "../../../../shared/components/atoms/stack";
import { Text } from "../../../../shared/components/atoms/text";
import { List } from "../../../../shared/components/molecules/list";
import { DRecordLink } from "../../../d-record/components/molecules/d-record-link";
import { NoteLink } from "../../../note/components/molecules/note-link";
import { useActiveOrbizFileHistory } from "../../hooks/reactive/use-active-orbiz-file-history";


export function ActiveOrbizFileHistory({ onClose }: { onClose?: () => void }) {
    const history = useActiveOrbizFileHistory();

    return (
        <VStack>
            <Header level={2}>Active Orbiz File History</Header>
            <List
                list={history}
                renderNode={(id) => {
                    if (id instanceof NoteId) {
                        return <NoteLink noteId={id} onOpened={onClose} />
                    } else if (id instanceof DRecordId) {
                        return <DRecordLink src={id} onOpened={onClose} />
                    } else {
                        return <Text>unknown id: {id}</Text>
                    }
                }}
            >
            </List>
        </VStack>
    )
}