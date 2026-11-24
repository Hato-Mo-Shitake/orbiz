import { IssueError } from "../../../../_shared/error";
import { TreeNode } from "../../../../_shared/types";
import { NoteKind } from "../note.types";
import { AnyNote, AnyNoteDateKey, AnyNoteSemanticOutlinksKey } from "./any-note.types";
import { extractNoteDate, extractNoteSemanticOutlinks } from "./extract-note-field.service";
import { NoteCollection } from "./note-collection";
import { NoteTreeCollection } from "./note-tree-collection";

export function groupNotesByKind(notes: readonly AnyNote[] | NoteCollection): Map<NoteKind, NoteCollection> {
    const notesByKind: Map<NoteKind, AnyNote[]> = new Map();

    for (const note of notes) {
        const kind = note.kind;
        const vals = notesByKind.get(kind);
        if (vals === undefined) {
            notesByKind.set(kind, [note]);
        } else {
            vals.push(note);
        }
    }

    const result: Map<NoteKind, NoteCollection> = new Map();
    for (const kind of notesByKind.keys()) {
        const notes = notesByKind.get(kind)!;
        result.set(kind, NoteCollection.from(notes));
    }

    return result;
}

export function toTreeBySemanticLink(notes: NoteCollection, linkKey: AnyNoteSemanticOutlinksKey = "belongsTo"): (NoteTreeCollection | AnyNote)[] {
    const noteMap = new Map(
        notes.value.map(note => [note.id.value, note])
    );

    // 親Note ID => 子Noteの配列
    const childrenMap = new Map<string, AnyNote[]>();

    // 親子関係を構築
    for (const note of notes.toArray()) {
        const outlinks = extractNoteSemanticOutlinks(note, linkKey);

        if (!outlinks) continue;
        for (const parentId of outlinks) {
            const parent = noteMap.get(parentId.value);

            // 親がNoteCollection内に存在しない場合は無視
            if (!parent) continue;

            const children = childrenMap.get(parentId.value) ?? [];
            children.push(note);
            childrenMap.set(parentId.value, children);
        }
    }

    // 再帰的にTreeNodeを構築
    const createTreeNode = (
        note: AnyNote
    ): TreeNode<AnyNote> => {
        const id = note.id.value;

        const children = childrenMap.get(id);

        return {
            node: note,
            ...(children?.length
                ? {
                    neighbors: children.map(child =>
                        createTreeNode(child)
                    )
                }
                : {})
        };
    };

    // 親を持たないNoteをルート候補として抽出
    const childIds = new Set<string>();

    for (const children of childrenMap.values()) {
        for (const child of children) {
            childIds.add(child.id.value);
        }
    }

    const checked = new Set<string>();

    const checkCircular = (
        note: AnyNote,
        path: Set<string>
    ): void => {
        const id = note.id.value;

        if (path.has(id)) {
            throw new IssueError({
                title: "Circular note relationship",
                location: "NoteDS Error: toTreeBySemanticLink",
                layer: "domain",
                message: `Circular note relationship detected: ${id}`
            });
        }

        if (checked.has(id)) return;

        const nextPath = new Set(path);
        nextPath.add(id);

        for (const child of childrenMap.get(id) ?? []) {
            checkCircular(child, nextPath);
        }

        checked.add(id);
    };

    // NoteCollection全体を検査
    for (const note of notes.toArray()) {
        checkCircular(note, new Set());
    }

    const roots = notes.toArray().filter(
        note => !childIds.has(note.id.value)
    );

    // 結果を構築
    return roots.map(root => {
        const tree = createTreeNode(root);

        return tree.neighbors?.length
            ? NoteTreeCollection.from(tree)
            : root;
    });
}

export function groupNotesByDate(
    notes: readonly AnyNote[] | NoteCollection,
    dateKey: AnyNoteDateKey
): Map<string | null | undefined, NoteCollection> {
    const notesByDate = new Map<string | null | undefined, AnyNote[]>();

    for (const note of notes) {
        const date = extractNoteDate(note, dateKey);

        const mapKey = (() => {
            if (date === undefined) {
                return undefined
            }

            if (date === null) {
                return null;
            }

            return date.toString("yyyy-MM-dd");
        })();

        const group = notesByDate.get(mapKey) ?? [];
        group.push(note);

        notesByDate.set(mapKey, group);
    }

    const result: Map<string | null | undefined, NoteCollection> = new Map();
    for (const date of notesByDate.keys()) {
        const notes = notesByDate.get(date)!;
        result.set(date, NoteCollection.from(notes));
    }

    return result;
}