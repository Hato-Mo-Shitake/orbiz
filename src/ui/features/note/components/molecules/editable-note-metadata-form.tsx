import { AllAnyNoteMetadata, AnyNote, AnyNoteDS, AnyNoteSemanticDateRecord, AnyNoteSemanticOutlinksKey, AnyNoteSemanticOutlinksRecord, NoteKind } from "../../../../../domain/note";
import { VStack } from "../../../../shared/components/atoms/stack";
import { NotePriorityInput } from "./note-priority-input";
import { NoteSemanticDatesInput } from "./note-semantic-dates-input";
import { NoteSemanticOutlinksInput } from "./note-semantic-outlinks-input";
import { NoteTagsInput } from "./note-tags-input";
import { NoteWeightInput } from "./note-weight-input";

export function EditableNoteMetadataForm({
    noteKind, metadata, onChange, onContextNameOptionsChange, originalNote
}: {
    noteKind: NoteKind,
    metadata: AllAnyNoteMetadata,
    onChange: (metadata: AllAnyNoteMetadata) => unknown,
    onContextNameOptionsChange?: (names: readonly string[]) => unknown,
    originalNote?: AnyNote
}) {
    const updateMetadata = <K extends keyof AllAnyNoteMetadata>(key: K, value: AllAnyNoteMetadata[K]) => {
        onChange({
            ...metadata,
            [key]: value
        })
    }
    const updateDates = (dates: AnyNoteSemanticDateRecord) => {
        onChange({
            ...metadata,
            ...dates,
        })
    }
    const updateOutlinks = (
        outlinks: AnyNoteSemanticOutlinksRecord,
        changedLinkKey: AnyNoteSemanticOutlinksKey,
        names: readonly string[]
    ) => {
        onChange({
            ...metadata,
            ...outlinks
        });
        if (changedLinkKey === "belongsTo") onContextNameOptionsChange?.(names);
    }

    return <VStack gap={8}>
        <NoteTagsInput
            originalNote={originalNote}
            tags={metadata.tags ?? originalNote?.tags}
            onChange={tags => updateMetadata("tags", tags)}
        />

        <NoteWeightInput
            noteKind={noteKind}
            weight={metadata.weight ?? AnyNoteDS.extractWeight(originalNote)}
            onChange={(weight) => updateMetadata("weight", weight)}
        />
        <NotePriorityInput
            noteKind={noteKind}
            priority={metadata.priority ?? AnyNoteDS.extractPriority(originalNote)}
            onChange={(priority) => updateMetadata("priority", priority)}
        />

        <NoteSemanticDatesInput
            noteKind={noteKind}
            originalNote={originalNote}
            dates={{
                "startedAt": metadata.startedAt !== undefined ? metadata.startedAt : AnyNoteDS.extractNoteDate(originalNote, "startedAt"),
                "dueAt": metadata.dueAt !== undefined ? metadata.dueAt : AnyNoteDS.extractNoteDate(originalNote, "dueAt"),
                "resolvedAt": metadata.resolvedAt !== undefined ? metadata.resolvedAt : AnyNoteDS.extractNoteDate(originalNote, "resolvedAt"),
            }}
            onChange={updateDates}
        />

        <NoteSemanticOutlinksInput
            noteKind={noteKind}
            inputNoteKind={originalNote?.kind}
            originalNote={originalNote}
            outlinks={{
                "belongsTo": metadata.belongsTo ?? originalNote?.belongsTo,
                "references": metadata.references ?? originalNote?.references,
                "creators": metadata.creators ?? AnyNoteDS.extractNoteSemanticOutlinks(originalNote, "creators")
            }}
            onChange={updateOutlinks}
        />
    </VStack>
}

// function getLabel(metadata: AllAnyNoteMetadata, originalNote?: AnyNote) {
//     return (key: keyof AllAnyNoteMetadata) => {
//         if (originalNote === undefined) {
//             return <Text weight="bold" size="lg">{key}</Text>
//         } else {
//             switch (key) {
//                 case "tags": {
//                     const tags = metadata.tags;
//                     return getLabelWithChanged(key, !tags?.equals(originalNote.tags));
//                 }
//                 case "belongsTo": {
//                     const belongsTo = metadata.belongsTo;
//                     return getLabelWithChanged(key, !belongsTo?.equals(originalNote.belongsTo));
//                 }
//                 case "references": {
//                     const references = metadata.references;
//                     return getLabelWithChanged(key, !references?.equals(originalNote.references));
//                 }
//                 case "creators": {
//                     const creators = metadata.creators;
//                     if (AnyNoteDS.hasCreators(originalNote)) {
//                         return getLabelWithChanged(key, !creators?.equals(originalNote.creators));
//                     } else {
//                         return getLabelWithChanged(key, creators !== undefined);
//                     }
//                 }
//                 case "weight": {
//                     const weight = metadata.weight;
//                     if (AnyNoteDS.hasWeight(originalNote)) {
//                         return getLabelWithChanged(key, !weight?.equals(originalNote.weight));
//                     } else {
//                         return getLabelWithChanged(key, weight !== undefined);
//                     }
//                 }
//                 case "priority": {
//                     const priority = metadata.priority;
//                     if (AnyNoteDS.hasPriority(originalNote)) {
//                         return getLabelWithChanged(key, !priority?.equals(originalNote.priority));
//                     } else {
//                         return getLabelWithChanged(key, priority !== undefined);
//                     }
//                 }
//                 case "startedAt": {
//                     const startedAt = metadata.startedAt;
//                     if (AnyNoteDS.hasStartedAt(originalNote)) {
//                         return getLabelWithChanged(key, !startedAt?.equals(originalNote.startedAt));
//                     } else {
//                         return getLabelWithChanged(key, startedAt !== undefined);
//                     }
//                 }
//                 case "dueAt": {
//                     const dueAt = metadata.dueAt;
//                     if (AnyNoteDS.hasDueAt(originalNote)) {
//                         const originalDueAt = originalNote.dueAt;
//                         return getLabelWithChanged(
//                             key,
//                             (dueAt && originalDueAt && !dueAt.equals(originalDueAt))
//                             || (dueAt !== originalDueAt)
//                         );
//                     } else {
//                         return getLabelWithChanged(key, dueAt !== undefined);
//                     }
//                 }
//                 case "resolvedAt": {
//                     const resolvedAt = metadata.resolvedAt;
//                     if (AnyNoteDS.hasResolvedAt(originalNote)) {
//                         const originalResolvedAt = originalNote.resolvedAt;
//                         return getLabelWithChanged(
//                             key,
//                             (resolvedAt && originalResolvedAt && !resolvedAt.equals(originalResolvedAt))
//                             || (resolvedAt !== originalResolvedAt)
//                         );
//                     } else {
//                         return getLabelWithChanged(key, resolvedAt !== undefined);
//                     }
//                 }
//             }
//         }
//     }
// }


// function getLabelWithChanged(label: string, changed: boolean) {
//     return <HStack>
//         <Text weight="bold" size="lg">{label}</Text>
//         {changed && <Pill label="changed" variant="accent" />}
//     </HStack>
// }