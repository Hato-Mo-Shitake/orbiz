import { Pill } from "../atoms/pill";
import { HStack } from "../atoms/stack";
import { Text } from "../atoms/text";

export function labelWithChanged(label: string, changed: boolean) {
    return <HStack>
        <Text weight="bold">{label}</Text>
        {changed && <Pill label="changed" variant="accent" />}
    </HStack>
}