import { AnyNote } from "../../../../../domain/note";
import { Badge } from "../../../../shared/components/atoms/badge";
import { useNoteTaskStatus } from "../../hooks/reactive/use-note-task-status";


export function TaskStatusBadge({ note }: { note: AnyNote }) {
    const status = useNoteTaskStatus(note);
    switch (status?.value) {
        case "inProgress":
            return <Badge label={status.value} colorSchema="error" variant="outline" />;
        case "waiting":
            return <Badge label={status.value} colorSchema="warning" variant="outline" />
        case "onHold":
            return <Badge label={status.value} colorSchema="success" variant="outline" />
        default:
            return null;
    }
}