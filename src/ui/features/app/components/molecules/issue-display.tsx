import { Issue } from "../../../../../app/stores/issue-store.types"
import { VStack } from "../../../../shared/components/atoms/stack"
import { Text } from "../../../../shared/components/atoms/text"

type Props = {
    issue: Issue
}

export function IssueDisplay({ issue }: Props) {
    return <VStack gap={0.5}>
        <Text> title: {issue.title}</Text>
        <Text>kind: {issue.kind}, severity: {issue.severity}</Text>
        <Text>layer: {issue.layer}, location: {issue.location}</Text>
        <Text>message: {issue.message}</Text>
        <Text>isCommitIssue: {issue.isCommitIssue ? "true" : "false"}</Text>
        <Text>occur: {issue.createdAt.toString("yyyy-MM-dd'T'HH:mm:ss")}</Text>
        {issue?.stackTrace &&
            < details >
                <summary>stack</summary>
                <Text>{issue.stackTrace}</Text>
            </details>
        }
    </VStack>
}