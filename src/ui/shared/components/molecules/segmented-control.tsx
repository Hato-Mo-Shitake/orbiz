import { Stack } from "../atoms/stack";

type Option = {
    label: string,
    value: string,
};
type SegmentedControlProps = {
    options: Option[] | readonly string[],
    value: string,
    onChange: (value: string) => unknown,
    direction?: 'vertical' | 'horizon',
};

export const SegmentedControl = ({
    options,
    value,
    onChange,
    direction = 'horizon',
}: SegmentedControlProps) => (
    <Stack
        gap={0}
        direction={direction}
        style={{
            border: 'var(--border-width) solid var(--background-modifier-border)',
            borderRadius: 'var(--radius-s)',
            overflow: 'hidden'
        }}
        className="segmented-control-molecule"
    // fullWidth={direction === 'horizon' ? true : false}
    >
        {options.map((opt) => {
            const optVal = typeof opt === "string" ? opt : opt.value;
            const optLabel = typeof opt === "string" ? opt : opt.label;
            const isSelected = optVal === value;
            return (
                <button
                    key={optVal}
                    onClick={() => onChange(optVal)}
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
                // <Fragment key={opt.value}>
                //     <Button
                //         onClick={() => onChange(opt.value)}
                //         variant={ isSelected ? "primary" : "secondary"}
                //     >
                //         {opt.label}
                //     </Button>
                // </Fragment>
            )
        })}
    </Stack>
)