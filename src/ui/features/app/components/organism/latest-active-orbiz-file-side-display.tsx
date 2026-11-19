import { NoteId } from "../../../../../domain/note";
import { DRecordId } from "../../../../../domain/note-sub/d-record";
import { Text } from "../../../../shared/components/atoms/text";
import { useLatestActiveOrbizFileId } from "../../hooks/reactive/use-latest-active-orbiz-file-id";
import { DRecordSideDisplay } from "./d-record-side-display";
import { NoteSideDisplay } from "./note-side-display";

export const LatestActiveOrbizFileSideDisplay = () => {
    const orbizFileId = useLatestActiveOrbizFileId();

    const Display = () => {
        if (orbizFileId === undefined) return <Text variant="error">
            Not found active orbiz-file
        </Text>

        if (orbizFileId instanceof NoteId) {
            return <NoteSideDisplay
                src={orbizFileId}
            />
        } else if (orbizFileId instanceof DRecordId) {
            return <DRecordSideDisplay
                src={orbizFileId}
            />
        } else {
            throw new Error("Unexpected process in LatestActiveOrbizFileSideDisplay")
        }
    }

    return (
        <Display />
    )
}
