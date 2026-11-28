import { NotePriority, NoteWeight } from "../..";
import { DateTime } from "../../../../_shared/date-time.vo";
import { IssueError } from "../../../../_shared/error";
import { MemoNote } from "../board-note/memo/memo-note";
import { NoticeNote } from "../board-note/notice/notice-note";
import { ScheduleNote } from "../board-note/schedule/schedule-note";
import { TaskNote } from "../board-note/task/task-note";
import { CreatoriumNote } from "../my-note/creatorium/creatorium-note";
import { FaqNote } from "../my-note/faq/faq-note";
import { GalleryNote } from "../my-note/gallery/gallery-note";
import { KnowledgeNote } from "../my-note/knowledge/knowledge-note";
import { NoteIdList } from "../note-id-list.vo";
import { NoteId } from "../note-id.vo";
import { NoteName } from "../note-name.vo";
import { NotePath } from "../note-path.vo";
import { NoteKind } from "../note.types";
import { anyNoteSemanticOutlinksKeys } from "./any-note.const";
import { AllAnyEntryDto, AllAnyNoteMetadata, AnyNote, AnyNoteEntry, AnyNoteSemanticOutlinksKey, NewAnyNoteParams } from "./any-note.types";
import { hasCreators, hasDueAt, hasPriority, hasResolvedAt, hasStartedAt, hasTaskStatus, hasWeight } from "./has-note-field.service";


export function createAnyNote(
    params: NewAnyNoteParams,
    now: DateTime,
    spaceName: string,
): AnyNote {
    const path = NotePath.createByNameAndKind({
        noteName: params.name,
        kind: params.kind,
        spaceName: spaceName,
    });
    const noteCoreEntry = {
        entryVersion: 1,
        createdAt: now,
        entryModifiedAt: now,
        id: NoteId.generate(),
        path,
    }

    return constructNote({
        ...noteCoreEntry,
        ...params,
    })
}

export function updateAnyNote(
    note: AnyNote,
    // now: DateTime,
    { newName, newKind, newMetadata }: {
        newName?: NoteName,
        newKind?: NoteKind,
        newMetadata?: AllAnyNoteMetadata
    }
): AnyNote {
    if (!newName && !newKind && (!newMetadata || Object.keys(newMetadata).length == 0)) return note;

    // const newVersion = note.entryVersion + 1;

    newKind ??= note.kind;
    newName ??= note.name;

    const newPath = note.path.withName(newName).withKind(newKind);

    const newBaseEntry = {
        id: note.id,
        entryVersion: note.entryVersion,
        createdAt: note.createdAt,
        entryModifiedAt: note.entryModifiedAt,
        path: newPath,
        tags: newMetadata?.tags ?? note.tags,
        belongsTo: newMetadata?.belongsTo ?? note.belongsTo,
        references: newMetadata?.references ?? note.references,
    }

    switch (newKind) {
        case "knowledge":
        case "gallery":
        case "creatorium":
        case "faq":
            {
                const weight = newMetadata?.weight
                    ?? (hasWeight(note) ? note.weight : NoteWeight.from("standard"));
                switch (newKind) {
                    case "creatorium": {
                        return CreatoriumNote.construct({
                            ...newBaseEntry,
                            kind: newKind,
                            weight,
                        });
                    }
                    case "knowledge": {
                        return KnowledgeNote.construct({
                            ...newBaseEntry,
                            kind: newKind,
                            weight,
                        });
                    }
                    case "gallery": {
                        const creators = newMetadata?.creators
                            ?? (hasCreators(note) ? note.creators : NoteIdList.empty());
                        return GalleryNote.construct({
                            ...newBaseEntry,
                            kind: newKind,
                            weight,
                            creators,
                        });
                    }
                    case "faq": {
                        const resolvedAt = newMetadata?.resolvedAt
                            ?? (hasResolvedAt(note) ? note.resolvedAt : null);

                        return FaqNote.construct({
                            ...newBaseEntry,
                            kind: newKind,
                            weight,
                            resolvedAt,
                        });
                    }
                }
            }
            break;
        case "task":
        case "schedule":
        case "memo":
        case "notice":
            {
                const priority = newMetadata?.priority
                    ?? (hasPriority(note) ? note.priority : NotePriority.from("normal"));
                const resolvedAt = newMetadata?.resolvedAt
                    ?? (hasResolvedAt(note) ? note.resolvedAt : null);

                switch (newKind) {
                    case "task": {
                        const startedAt = newMetadata?.startedAt
                            ?? (hasStartedAt(note) ? note.startedAt : null);
                        if (startedAt === null) {
                            throw new IssueError({
                                title: "StartedAt is empty to update note",
                                layer: "domain",
                                location: "NoteDS: updateAnyNote",
                                message: `startedAt is empty to update note, path: ${note.path.value}`
                            });
                        }

                        const dueAt = newMetadata?.dueAt
                            ?? (hasDueAt(note) ? note.dueAt : null);
                        if (dueAt === null) {
                            throw new IssueError({
                                title: "DueAt is empty to update note",
                                layer: "domain",
                                location: "NoteDS: updateAnyNote",
                                message: `dueAt is empty to update note, path: ${note.path.value}`
                            });
                        }

                        const taskStatus = newMetadata?.status
                            ?? (hasTaskStatus(note) ? note.status : null);
                        if (taskStatus === null) {
                            throw new IssueError({
                                title: "TaskStatus is empty to update note",
                                layer: "domain",
                                location: "NoteDS: updateAnyNote",
                                message: `taskStatus is empty to update note, path: ${note.path.value}`
                            });
                        }
                        return TaskNote.construct({
                            ...newBaseEntry,
                            kind: newKind,
                            priority,
                            resolvedAt,
                            startedAt,
                            dueAt,
                            status: taskStatus,
                        });
                    }
                    case "schedule": {
                        const startedAt = newMetadata?.startedAt
                            ?? (hasStartedAt(note) ? note.startedAt : null);
                        if (startedAt === null) {
                            throw new IssueError({
                                title: "StartedAt is empty to update note",
                                layer: "domain",
                                location: "NoteDS: updateAnyNote",
                                message: `startedAt is empty to update note, path: ${note.path.value}`
                            });
                        }

                        const dueAt = newMetadata?.dueAt
                            ?? (hasDueAt(note) ? note.dueAt : null);
                        return ScheduleNote.construct({
                            ...newBaseEntry,
                            kind: newKind,
                            priority,
                            resolvedAt,
                            startedAt,
                            dueAt,
                        });
                    }
                    case "notice": {
                        return NoticeNote.construct({
                            ...newBaseEntry,
                            kind: newKind,
                            priority,
                            resolvedAt,
                        });
                    }
                    case "memo": {
                        return MemoNote.construct({
                            ...newBaseEntry,
                            kind: newKind,
                            priority,
                            resolvedAt,
                        });
                    }
                }
            }
    }



}
export function removeSemanticOutlinks(removeIds: NoteIdList | NoteId, note: AnyNote): AnyNote {
    let result: AnyNote = note;
    for (const key of anyNoteSemanticOutlinksKeys) {
        result = removeSemanticOutlink(removeIds, key, result);
    }
    return result;
}

export function removeSemanticOutlink(removeIds: NoteIdList | NoteId, key: AnyNoteSemanticOutlinksKey, note: AnyNote): AnyNote {
    switch (key) {
        case "belongsTo":
            return note.withBelongsTo(note.belongsTo.remove(removeIds));
        case "references":
            return note.withReferences(note.references.remove(removeIds));
        case "creators": {
            if (hasCreators(note)) {
                return note.withCreators(note.creators.remove(removeIds));
            } else {
                return note;
            }
        }
    }
}



export const constructNote = (entry: AnyNoteEntry): AnyNote => {
    switch (entry.kind) {
        case "knowledge": {
            return KnowledgeNote.construct(entry);
        }
        case "gallery": {
            return GalleryNote.construct(entry);
        }
        case "creatorium": {
            return CreatoriumNote.construct(entry);
        }
        case "faq": {
            return FaqNote.construct(entry);
        }
        case "task": {
            return TaskNote.construct(entry);
        }
        case "schedule": {
            return ScheduleNote.construct(entry);
        }
        case "notice": {
            return NoticeNote.construct(entry);
        }
        case "memo": {
            return MemoNote.construct(entry);
        }
    }
}

export function toAllAnyEntryDto(entry: AnyNoteEntry): AllAnyEntryDto {
    const primitiveEntry: AllAnyEntryDto = {
        path: entry.path.value,

        id: entry.id.value,
        entryVersion: entry.entryVersion,
        createdAt: entry.createdAt.toString(),
        entryModifiedAt: entry.entryModifiedAt.toString(),
        kind: entry.kind,

        tags: entry.tags.toStringArray(),

        startedAt: undefined,
        dueAt: undefined,
        resolvedAt: undefined,

        belongsTo: entry.belongsTo.toStringArray(),
        references: entry.references.toStringArray(),
        creators: undefined,

        weight: undefined,
        priority: undefined,

        status: undefined,
    }

    if ("weight" in entry) {
        primitiveEntry.weight = entry.weight.value;
    }
    if ("priority" in entry) {
        primitiveEntry.priority = entry.priority.value;
    }

    // date
    if ("startedAt" in entry) {
        primitiveEntry.startedAt = entry.startedAt?.toString() || null;
    }
    if ("dueAt" in entry) {
        primitiveEntry.dueAt = entry.dueAt?.toString() || null;
    }
    if ("resolvedAt" in entry) {
        primitiveEntry.resolvedAt = entry.resolvedAt?.toString() || null;
    }

    // link
    if ("creators" in entry) {
        primitiveEntry.creators = entry.creators.toStringArray();
    }

    // status
    if ("status" in entry) {
        primitiveEntry.status = entry.status.value;
    }

    const unmappedKeys = Object.keys(entry).filter(
        key => !Object.prototype.hasOwnProperty.call(primitiveEntry, key),
    );
    if (unmappedKeys.length > 0) {
        throw new IssueError({
            title: "Invalid Note domain service",
            layer: "domain",
            location: "toPrimitiveAllAnyEntry()",
            message: `Unmapped AnyNoteEntry keys: ${unmappedKeys.join(", ")}`
        });
    }

    return primitiveEntry;
}