import { extractBaseNameFromPath } from "../../../../../_shared/utils"
import { NoteId } from "../../../../../domain/note"
import { Text } from "../../../../shared/components/atoms/text"
import { FileLink } from "../../../app/components/molecules/file-link"
import { useNotePathString } from "../../hooks/reactive/use-note-path-string"

type Props = {
    noteId: NoteId | string,
    onOpened?: (path: string) => void,
    variant?: "link" | "normal"
}

export const NoteLink = ({ noteId, onOpened, variant }: Props) => {
    const path = useNotePathString(noteId instanceof NoteId ? noteId.value : noteId);

    return (<>{
        path ?
            < FileLink
                label={extractBaseNameFromPath(path)}
                path={path}
                onOpened={onOpened}
                variant={variant}
            /> : <Text variant="error">Not found path by id: {noteId.toString()}</Text>
    }</>)
}