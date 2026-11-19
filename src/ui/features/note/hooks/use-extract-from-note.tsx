import { useCallback } from "react";
import { AnyNote, AnyNoteDS, AnyNoteSemanticDateKey, AnyNoteSemanticOutlinksKey, NoteNameList } from "../../../../domain/note";
import { AnyNoteSemanticOutlinkNamesRecord } from "../components/note.types";
import { useGetNoteNames } from "./query/use-get-note-name";

export function useExtractNoteSemanticOutlinkNamesRecord() {
    const getNoteNames = useGetNoteNames();
    const extractOutlinkNames = (note: AnyNote | undefined, key: AnyNoteSemanticOutlinksKey) => {
        if (note === undefined) return NoteNameList.empty();

        if (key === "belongsTo" || key === "references") {
            return getNoteNames(note[key]);
        }

        if (key === "creators" && "creators" in note) {
            return getNoteNames(note["creators"]);
        }

        return NoteNameList.empty();
    }

    return useCallback((note: AnyNote | undefined): AnyNoteSemanticOutlinkNamesRecord => {
        return {
            belongsTo: extractOutlinkNames(note, "belongsTo"),
            references: extractOutlinkNames(note, "references"),
            creators: extractOutlinkNames(note, "creators"),
        }
    }, [getNoteNames])
}

export function useExtractNoteSemanticDateRecord() {
    const extractSemanticDate = (note: AnyNote | undefined, key: AnyNoteSemanticDateKey) => {
        if (note === undefined) return undefined;

        switch (key) {
            case "resolvedAt":
                if (AnyNoteDS.hasResolvedAt(note)) return note.resolvedAt;
                break;
            case "dueAt":
                if (AnyNoteDS.hasDueAt(note)) return note.dueAt;
                break;
            case "startedAt":
                if (AnyNoteDS.hasStartedAt(note)) return note.startedAt;
                break;
        }

        return undefined;
    }

    return useCallback((note: AnyNote | undefined) => {
        return {
            resolvedAt: extractSemanticDate(note, "resolvedAt"),
            startedAt: extractSemanticDate(note, "startedAt"),
            dueAt: extractSemanticDate(note, "dueAt"),
        };
    }, [])
}

