import { CSSProperties, ReactNode } from "react";

type ListProps<T> = {
    list: readonly T[];
    renderNode: (node: T) => ReactNode;
    style?: CSSProperties
}

export function List<T>({ list, renderNode, style }: ListProps<T>) {
    style ??= { marginTop: "0.3rem" };
    return (
        <ul style={style}>
            {list.map((node, index) => (
                <li key={index}>
                    {renderNode(node)}
                </li>
            ))}
        </ul>
    )
}