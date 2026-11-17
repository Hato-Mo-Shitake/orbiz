import { useCallback } from "react";
import { ResultModalProps } from "../../app/modal.types";
import { useOrbizSpace } from "../context/use-context";
import { Button } from "../shared/components/atoms/button";
import { Header } from "../shared/components/atoms/header";
import { HStack, VStack } from "../shared/components/atoms/stack";


type BaseProps = {
    title?: string,
}

function BooleanInputModal({
    title,
    onSubmit
}: BaseProps & { onSubmit: (value: boolean) => void }) {

    const handleClick = (value: boolean) => {
        onSubmit(value);
    }

    return (
        <VStack>
            {title && <Header level={5}>{title}</Header>}
            <HStack>
                <Button onClick={() => handleClick(true)}>Yes</Button>
                <Button onClick={() => handleClick(false)}>No</Button>
            </HStack>
        </VStack>
    )
}

export function useOpenBooleanInputModal() {
    const orbizSpace = useOrbizSpace();
    return useCallback((title: string) => {
        return orbizSpace.modal.openAndGetResult(renderBooleanInputModal, {
            title,
        })
    }, [orbizSpace])
}
export function renderBooleanInputModal({
    title,
    onSubmit,
    onClose
}: ResultModalProps<BaseProps, boolean>) {
    return <BooleanInputModal
        title={title}
        onSubmit={onSubmit}
    />
}