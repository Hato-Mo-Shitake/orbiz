import { Header } from "../../../../shared/components/atoms/header";
import { VStack } from "../../../../shared/components/atoms/stack";
import { useIssues } from "../../hooks/reactive/use-issues";
import { IssueDisplay } from "../molecules/issue-display";

export function IssuesDisplay() {
    const issues = useIssues();

    return <VStack>
        <Header level={2}>issues</Header>
        <VStack gap={4}>
            {issues.map(issue => <>
                <IssueDisplay issue={issue} />
            </>)}
        </VStack>
    </VStack>
}