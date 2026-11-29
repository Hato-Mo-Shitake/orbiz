import { noteCoreDateKeys } from "../../note.const";
import { myNoteSemanticOutlinksKeys } from "../my-note.const";
import { KnowledgeNoteDateKey, KnowledgeNoteSemanticOutlinksKey } from "./knowledge-note.types";

export const knowledgeNoteSemanticDateKeys = [
] as const;
export const knowledgeNoteDateKeys = [
    ...noteCoreDateKeys,
    ...knowledgeNoteSemanticDateKeys,
] as const;
export function isKnowledgeNoteDateKey(key: unknown): key is KnowledgeNoteDateKey {
    return knowledgeNoteDateKeys.includes(key as KnowledgeNoteDateKey);
}

export const knowledgeNoteUniqueSemanticOutlinksKeys = [
    "creators"
] as const;
export const knowledgeNoteSemanticOutlinksKeys = [
    ...myNoteSemanticOutlinksKeys,
    ...knowledgeNoteUniqueSemanticOutlinksKeys,
] as const;
export function isKnowledgeNoteSemanticOutlinksKey(key: unknown): key is KnowledgeNoteSemanticOutlinksKey {
    return knowledgeNoteSemanticOutlinksKeys.includes(key as KnowledgeNoteSemanticOutlinksKey);
}
