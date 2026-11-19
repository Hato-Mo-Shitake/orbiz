import { noteCoreDateKeys, noteSemanticOutlinksKeys } from "../note.const";
import { MyNoteSemanticOutlinksKey, NoteWeightValue } from "./my-note.types";

export const myNoteUniqueSemanticOutlinksKeys = [
] as const;
export const myNoteSemanticOutlinksKeys = [
    ...noteSemanticOutlinksKeys,
    ...myNoteUniqueSemanticOutlinksKeys
] as const;
export function isMyNoteSemanticOutlinksKey(key: unknown): key is MyNoteSemanticOutlinksKey {
    return myNoteSemanticOutlinksKeys.includes(key as MyNoteSemanticOutlinksKey);
}

export const myNoteSemanticDateKeys = [
];
export const myNoteDateKeys = [
    ...noteCoreDateKeys,
    ...myNoteSemanticDateKeys
] as const;

export const noteWeightList = [
    "standard",
    "valuable",
    "essential"
] as const;
export function isNoteWeightValue(weight: unknown): weight is NoteWeightValue {
    return noteWeightList.includes(weight as NoteWeightValue);
}