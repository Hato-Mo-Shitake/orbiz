import React, { useEffect, useRef } from "react";
import { UiUtilsFacades } from "../../../../_shared/ui-utils-facades";

type IconSize = 'sm' | 'md' | 'lg';

type Props = {
    name: string
    size?: IconSize
    onClick?: () => unknown,
}

export const Icon: React.FC<Props> = ({ name, size = "md", onClick }) => {
    const sizeMap: Record<IconSize, string> = {
        sm: 'var(--size-4-4)',
        md: 'var(--size-4-6)',
        lg: 'var(--size-4-9)',
    };

    const ref = useRef<HTMLSpanElement | null>(null)

    useEffect(() => {
        if (ref.current) {
            UiUtilsFacades.setIcon(ref.current, name);
            ref.current.style.setProperty("--icon-size", sizeMap[size]);
        }
    }, [name])

    const style = {
        display: "inline-flex",
        justifyContent: "center",
        alignItems: "center",
        cursor: onClick ? "pointer" : "default",
    }


    return (
        <span
            ref={ref}
            className="icon-atom"
            style={style}
            onClick={onClick}
        />
    )
}