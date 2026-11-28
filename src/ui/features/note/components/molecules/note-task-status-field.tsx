import { AnyNote, TaskStatus, taskStatusList } from "../../../../../domain/note";
import { SegmentedControl } from "../../../../shared/components/molecules/segmented-control";
import { useUpdateNoteTaskStatus } from "../../hooks/command/use-update-note-task-status";
import { useNoteResolvedAt } from "../../hooks/reactive/use-note-date-attr";
import { useNoteTaskStatus } from "../../hooks/reactive/use-note-task-status";

export function NoteTaskStatusField({ note }: { note: AnyNote }) {
    const status = useNoteTaskStatus(note);
    const resolvedAt = useNoteResolvedAt(note);
    const update = useUpdateNoteTaskStatus();

    if (!status || resolvedAt) return null;

    return <SegmentedControl
        options={taskStatusList}
        value={status.value}
        onChange={async (newStatus) => {
            await update(note.id, TaskStatus.fromString(newStatus))
        }}
    />
}