
import { DateTime } from "../../../../_shared/date-time.vo";
import { NotePriority } from "../board-note/note-priority.vo";
import { NoteWeight } from "../my-note/note-weight.vo";
import { NoteIdList } from "../note-id-list.vo";
import { anyNoteDateKeys, anyNoteSemanticOutlinksKeys, isAnyNoteSemanticOutlinksKey } from "./any-note.const";
import { AnyNote, AnyNoteDateKey, AnyNoteDateRecord, AnyNoteSemanticOutlinksKey, AnyNoteSemanticOutlinksRecord } from "./any-note.types";
import { hasCreators, hasDueAt, hasPriority, hasResolvedAt, hasStartedAt, hasWeight } from "./has-note-field.service";

export function extractWeight(note: AnyNote | undefined): NoteWeight | undefined {
    if (!note) return undefined;
    if (hasWeight(note)) return note.weight;
    return undefined;
}
export function extractPriority(note: AnyNote | undefined): NotePriority | undefined {
    if (!note) return undefined;
    if (hasPriority(note)) return note.priority;
    return undefined;
}

export function extractNoteDate(
    note: AnyNote | undefined,
    key: AnyNoteDateKey,
): DateTime | null | undefined {
    if (note === undefined) return undefined;
    switch (key) {
        case "createdAt":
        case "entryModifiedAt":
            return note[key];
        case "resolvedAt":
            if (hasResolvedAt(note)) {
                return note[key];
            } else {
                return undefined;
            }
        case "dueAt":
            if (hasDueAt(note)) {
                return note[key];
            } else {
                return undefined;
            }
        case "startedAt":
            if (hasStartedAt(note)) {
                return note[key];
            } else {
                return undefined;
            }
    }
}
export function extractNoteDates(
    note: AnyNote,
    keys?: AnyNoteDateKey[],
): DateTime[] {
    const result: DateTime[] = [];
    for (const key of keys || anyNoteDateKeys) {
        const date = extractNoteDate(note, key);
        if (!date) continue;
        result.push(date);
    }
    return result;
}

export function extractNoteDateRecord(
    note: AnyNote,
): AnyNoteDateRecord {
    const dates: AnyNoteDateRecord = {
        createdAt: note.createdAt,
        entryModifiedAt: note.entryModifiedAt,
        startedAt: undefined,
        dueAt: undefined,
        resolvedAt: undefined,
    }

    if (hasStartedAt(note)) {
        dates.startedAt = note.startedAt;
    }

    if (hasDueAt(note)) {
        dates.dueAt = note.dueAt;
    }

    if (hasResolvedAt(note)) {
        dates.resolvedAt = note.resolvedAt;
    }

    return dates;
}

export function extractNoteSemanticOutlinks(
    note?: AnyNote,
    keys?: AnyNoteSemanticOutlinksKey | readonly AnyNoteSemanticOutlinksKey[]
): NoteIdList | undefined {
    if (note === undefined) return undefined;
    const extract = (key: AnyNoteSemanticOutlinksKey): NoteIdList | undefined => {
        switch (key) {
            case "belongsTo":
            case "references":
                return note[key];
            case "creators":
                if (hasCreators(note)) {
                    return note[key];
                } else {
                    return undefined;
                }
        }
    }

    if (isAnyNoteSemanticOutlinksKey(keys)) {
        return extract(keys);
    }

    let result: NoteIdList | undefined = undefined;
    for (const key of (keys ?? anyNoteSemanticOutlinksKeys)) {
        const ids = extract(key);
        if (ids === undefined) continue;
        if (!result) {
            result = ids;
        } else {
            result = result.add(ids);
        }
    }

    return result;
}

export const extractNoteSemanticOutlinksRecord = (
    note: AnyNote
): AnyNoteSemanticOutlinksRecord => {
    const outlinks: AnyNoteSemanticOutlinksRecord = {
        "belongsTo": note.belongsTo,
        "references": note.references,
        "creators": undefined
    }

    if (hasCreators(note)) {
        outlinks.creators = note.creators;
    }

    return outlinks;
}