import { useCallback } from "react";
import { ResultModalProps } from "../../app/modal.types";
import { useOrbizSpace } from "../context/use-context";
import { Button } from "../shared/components/atoms/button";
import { Header } from "../shared/components/atoms/header";
import { HStack, VStack } from "../shared/components/atoms/stack";

type Props = {
    title?: string,
    options: { label: string, value: string }[] | string[]
    onSubmit: (value: string) => void
}
export function SelectInputModal({
    title, options, onSubmit
}: Props) {
    return (
        <VStack>
            {title && <Header level={5}>{title}</Header>}
            <HStack>
                {options.map((opt) => {
                    const label = typeof opt === "string" ? opt : opt.label;
                    const val = typeof opt === "string" ? opt : opt.value;
                    return <Button
                        key={label}
                        onClick={() => {
                            onSubmit(val);
                        }}
                    >{label}</Button>
                })}
            </HStack>
        </VStack>
    )
}

type BaseProps = {
    title?: string,
    options: { label: string, value: string }[] | string[]
}
type Result = string;

export function useOpenSelectInputModal() {
    const orbizSpace = useOrbizSpace();
    return useCallback(async ({ title, options }: {
        title?: string,
        options: { label: string, value: string }[] | string[]
    }) => {
        return await orbizSpace.modal.openAndGetResult(renderSelectInputModal, {
            title,
            options
        })
    }, [orbizSpace])
}
export function renderSelectInputModal({
    title,
    options,
    onSubmit,
    onClose
}: ResultModalProps<BaseProps, Result>) {
    return <SelectInputModal
        title={title}
        options={options}
        onSubmit={onSubmit}
    />
}