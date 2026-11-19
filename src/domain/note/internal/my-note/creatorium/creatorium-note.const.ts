import { noteCoreDateKeys } from "../../note.const";
import { myNoteSemanticOutlinksKeys } from "../my-note.const";
import { CreatoriumNoteDateKey, CreatoriumNoteSemanticOutlinksKey } from "./creatorium-note.types";

export const creatoriumNoteSemanticDateKeys = [
] as const;
export const creatoriumNoteDateKeys = [
    ...noteCoreDateKeys,
    ...creatoriumNoteSemanticDateKeys,
] as const;
export function isCreatoriumNoteDateKey(key: unknown): key is CreatoriumNoteDateKey {
    return creatoriumNoteDateKeys.includes(key as CreatoriumNoteDateKey);
}

export const creatoriumNoteUniqueSemanticOutlinksKeys = [
] as const;
export const creatoriumNoteSemanticOutlinksKeys = [
    ...myNoteSemanticOutlinksKeys,
    ...creatoriumNoteUniqueSemanticOutlinksKeys,
] as const;
export function isCreatoriumNoteSemanticOutlinksKey(key: unknown): key is CreatoriumNoteSemanticOutlinksKey {
    return creatoriumNoteSemanticOutlinksKeys.includes(key as CreatoriumNoteSemanticOutlinksKey);
}
