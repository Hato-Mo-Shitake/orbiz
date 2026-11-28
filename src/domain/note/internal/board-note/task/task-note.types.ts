import { DateTime } from "../../../../../_shared/date-time.vo";
import { BoardNoteEntry } from "../board-note.types";
import { taskNoteDateKeys, taskNoteSemanticOutlinksKeys, taskStatusList, } from "./task-note.const";
import { TaskStatus } from "./task-status";

export type TaskNoteEntry = BoardNoteEntry & Readonly<{
    startedAt: DateTime,
    dueAt: DateTime,
    status: TaskStatus,
    kind: "task"
}>
export type TaskNoteDateKey = typeof taskNoteDateKeys[number];
export type TaskNoteSemanticOutlinksKey = typeof taskNoteSemanticOutlinksKeys[number];

export type TaskStatusValue = typeof taskStatusList[number];