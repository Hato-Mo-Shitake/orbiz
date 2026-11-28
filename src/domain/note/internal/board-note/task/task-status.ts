import { IssueError } from "../../../../../_shared/error";
import { ValueObject } from "../../../../../_shared/value-object.vo";
import { isTaskStatusValue } from "./task-note.const";
import { TaskStatusValue } from "./task-note.types";

export class TaskStatus extends ValueObject<TaskStatusValue> {
    readonly brand = "TaskStatus" as const;

    private constructor(status: TaskStatusValue) {
        super(status);
    }

    static from(status: TaskStatusValue): TaskStatus {
        return new TaskStatus(status);
    }
    static fromString(status: string): TaskStatus {
        if (!isTaskStatusValue(status)) {
            throw new IssueError({
                title: "DomainError: TaskNote",
                layer: "domain",
                location: "TaskStatus.fromString()",
                message: `Invalid task status value: ${status}`,
            });
        }
        return TaskStatus.from(status);
    }

    is(value: TaskStatusValue): boolean {
        return this._value === value;
    }

    get value(): TaskStatusValue {
        return this._value;
    }

    toString(): TaskStatusValue {
        return this._value;
    }
}