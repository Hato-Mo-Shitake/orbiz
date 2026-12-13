import { Header } from "../../../../shared/components/atoms/header";
import { VStack } from "../../../../shared/components/atoms/stack";
import { useLogs } from "../../hooks/reactive/use-logs";
import { LogDisplay } from "../molecules/log-display";

export function LogsDisplay() {
    const logs = useLogs();

    return <VStack>
        <Header level={2}>logs</Header>
        <VStack gap={4}>
            {logs.map(log => <>
                <LogDisplay log={log} />
            </>)}
        </VStack>
    </VStack>
}