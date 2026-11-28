import { NoteId } from "../../../../../domain/note";
import { DRecordId } from "../../../../../domain/note-sub/d-record";
import { Text } from "../../../../shared/components/atoms/text";
import { List } from "../../../../shared/components/molecules/list";
import { DRecordLink } from "../../../d-record/components/molecules/d-record-link";
import { NoteLink } from "../../../note/components/molecules/note-link";
import { useActiveOrbizFileHistory } from "../../hooks/reactive/use-active-orbiz-file-history";


export function ActiveOrbizFileHistory({ onClose }: { onClose?: () => void }) {
    const history = useActiveOrbizFileHistory();

    return (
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
            style={{ "marginTop": 0, "marginBottom": "0.5rem", "marginLeft": "0.5rem", "paddingLeft": "1rem" }}
        >
        </List>
    )
}