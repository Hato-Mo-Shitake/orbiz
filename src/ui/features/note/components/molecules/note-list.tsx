import React, { CSSProperties, ReactNode } from "react";
import { TreeNode } from "../../../../../_shared/types";
import { AnyNote, NoteTreeCollection } from "../../../../../domain/note";

export function NoteList({ items, render, style }: {
    items: readonly (NoteTreeCollection | AnyNote)[],
    render: (note: AnyNote) => ReactNode,
    style?: CSSProperties
}) {
    return (
        <ul style={style}>
            {items.map((item) => {
                if (item instanceof NoteTreeCollection) {
                    return (
                        <li key={item.root.id.value}>
                            {render(item.root)}

                            {renderTreeNode(item.value, render)}
                        </li>
                    );
                }

                return (
                    <li key={item.id.value}>
                        {render(item)}
                    </li>
                );
            })}
        </ul>
    );
}

function renderTreeNode(
    tree: TreeNode<AnyNote>,
    render: (note: AnyNote) => ReactNode
): React.ReactNode {
    return (
        <>
            {tree.neighbors?.length ? (
                <ul>
                    {tree.neighbors.map(child => (
                        <li key={child.node.id.value}>
                            {render(child.node)}
                            {renderTreeNode(child, render)}
                        </li>
                    ))}
                </ul>
            ) : null}
        </>
    );
}