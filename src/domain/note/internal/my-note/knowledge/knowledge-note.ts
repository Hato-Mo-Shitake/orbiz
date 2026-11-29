import { Note } from "../../note";
import { NoteIdList } from "../../note-id-list.vo";
import { MyNote } from "../my-note";
import { MyNoteEntry } from "../my-note.types";
import { KnowledgeNoteEntry } from "./knowledge-note.types";

export class KnowledgeNote extends MyNote {
    readonly kind = "knowledge" as const;
    readonly creators: NoteIdList;
    protected constructor(entry: KnowledgeNoteEntry) {
        super(entry);
        this.creators = entry.creators;
        Note._validateKind(entry, this.kind);
        Note._validateSemanticOutlinks(entry.id, entry.creators);
    }

    static construct(entry: KnowledgeNoteEntry): KnowledgeNote {
        return new KnowledgeNote(entry);
    }

    protected _withMyNoteEntry(entry: MyNoteEntry): this {
        return KnowledgeNote.construct({
            ...entry,
            kind: this.kind,
            creators: this.creators,
        }) as this;
    }

    withCreators(creators: NoteIdList): this {
        if (creators.equals(this.creators)) return this;

        return KnowledgeNote.construct({
            ...this.getEntry(),
            creators
        }) as this;
    }

    getEntry(): KnowledgeNoteEntry {
        return {
            ...super.getEntry(),
            kind: "knowledge",
            creators: this.creators
        }
    }
}