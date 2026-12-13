import { Log } from "../../../../../app/stores/log-store.types"
import { VStack } from "../../../../shared/components/atoms/stack"
import { Text } from "../../../../shared/components/atoms/text"

type Props = {
    log: Log
}

export function LogDisplay({ log }: Props) {
    return <VStack gap={0.5}>
        <Text>kind: {log.kind}</Text>
        <Text>message: {log.message}</Text>
        <Text>occur: {log.createdAt.toString("yyyy-MM-dd'T'HH:mm:ss")}</Text>
    </VStack>
}