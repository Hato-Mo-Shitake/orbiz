import { Stack } from "../atoms/stack";

type Option = {
    label: string,
    value: string,
} | string;
type SegmentedControlProps = {
    options: Option[],
    values: string[],
    onChange: (values: string[]) => void,
    direction?: 'vertical' | 'horizon'
};

export const MultiSegmentedControl = ({
    options,
    values,
    onChange,
    direction = 'horizon'
}: SegmentedControlProps) => {

    const handleAdd = (value: string) => {
        onChange([
            ...values,
            value
        ]);
    }
    const handleRemove = (value: string) => {
        onChange(values.filter(val => val !== value));
    }

    return <Stack
        gap={0}
        direction={direction}
        style={{
            border: 'var(--border-width) solid var(--background-modifier-border)',
            borderRadius: 'var(--radius-s)',
            overflow: 'hidden'
        }}
        className="multi-segmented-control-molecule"
    >
        {options.map((opt) => {
            const optVal = typeof opt === "string" ? opt : opt.value;
            const optLabel = typeof opt === "string" ? opt : opt.label;
            const isSelected = values.includes(optVal);
            return (
                <button
                    key={optVal}
                    onClick={() => {
                        if (isSelected) {
                            handleRemove(optVal);
                        } else {
                            handleAdd(optVal);
                        }
                    }}
                    style={{
                        flex: 1,
                        padding: 'var(--size-4-1) var(--size-4-3)',
                        fontSize: 'var(--font-ui-small)',
                        backgroundColor: isSelected ? 'var(--interactive-accent)' : 'transparent',
                        color: isSelected ? 'var(--text-on-accent)' : 'var(--text-muted)',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'all 0.1s ease'
                    }}
                >
                    {optLabel}
                </button>
            )
        })}
    </Stack>
}