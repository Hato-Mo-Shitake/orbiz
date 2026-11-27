import { useOpenDRecordSearcherModal } from "../../../../modal/d-record-searcher-modal";
import { Header } from "../../../../shared/components/atoms/header";
import { HStack, VStack } from "../../../../shared/components/atoms/stack";
import { Text } from "../../../../shared/components/atoms/text";
import { Field } from "../../../../shared/components/molecules/field";
import { List } from "../../../../shared/components/molecules/list";
import { DRecordLink } from "../../../d-record/components/molecules/d-record-link";
import { NoteLink } from "../../../note/components/molecules/note-link";
import { UnresolvedNoteListField } from "../../../note/components/molecules/unresolved-note-list-field";
import { useNoteList } from "../../../note/hooks/reactive/use-note-list";
import { useToday } from "../../hooks/reactive/use-today";
import { ActiveOrbizFileHistory } from "../molecules/active-orbiz-file-history";

export function OrbizHome() {
    const masterNoteList = useNoteList("master");
    const unresolvedNoteList = useNoteList("unresolved");

    const today = useToday();

    const openDRecordSearcher = useOpenDRecordSearcherModal();
    return <VStack>
        <Header level={1} noMargin>Orbiz Home</Header>

        <HStack gap={2}>
            <Text
                onClick={() => openDRecordSearcher({ defaultTab: "byWeek", defaultWeekFrom: today.addWeeks(-1) })}
                variant="normal"
            >
                {"<<"}
            </Text>
            <DRecordLink src={today} variant="normal" />
            <Text
                onClick={() => openDRecordSearcher({ defaultTab: "byWeek", defaultWeekFrom: today })}
                variant="normal"
            >
                {">>"}
            </Text>
        </HStack>

        <UnresolvedNoteListField
            unresolvedNotes={unresolvedNoteList}
        />

        <Field label="Master" labelSize="lg">
            {masterNoteList && <List
                list={masterNoteList.value}
                renderNode={note => <NoteLink noteId={note.id} />}
            />}
        </Field>

        <Field label="Active History" labelSize="lg">
            <ActiveOrbizFileHistory />
        </Field>
    </VStack>
}