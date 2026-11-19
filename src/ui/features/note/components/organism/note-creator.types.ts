import { AllAnyNoteMetadata, NoteKind, NoteName } from "../../../../../domain/note";


export type DefaultNoteCreatorParams = {
    name?: NoteName,
    kind?: NoteKind,
    // tags?: NoteTagList,
    // semanticOutlinks?: Partial<AnyNoteSemanticOutlinksRecord>,
    // semanticDates?: Partial<AnyNoteSemanticDateRecord>,
    // wight?: NoteWeight,
    // priority?: NotePriority,
} & AllAnyNoteMetadata;