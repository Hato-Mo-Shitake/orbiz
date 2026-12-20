import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { useOpenDRecordSearcherModal } from "../../../../modal/d-record-searcher-modal";
import { useOpenNoteCreatorModal } from "../../../../modal/note-creator-modal";
import { Header } from "../../../../shared/components/atoms/header";
import { Icon } from "../../../../shared/components/atoms/icon";
import { HStack, VStack } from "../../../../shared/components/atoms/stack";
import { Text } from "../../../../shared/components/atoms/text";
import { Tabs } from "../../../../shared/components/layouts/tabs";
import { Field } from "../../../../shared/components/molecules/field";
import { DRecordLink } from "../../../d-record/components/molecules/d-record-link";
import { NoteLink } from "../../../note/components/molecules/note-link";
import { NoteList } from "../../../note/components/molecules/note-list";
import { UnresolvedNoteListField } from "../../../note/components/molecules/unresolved-note-list-field";
import { useNoteList } from "../../../note/hooks/reactive/use-note-list";
import { useToday } from "../../hooks/reactive/use-today";
import { ActiveOrbizFileHistory } from "../molecules/active-orbiz-file-history";

export function OrbizHome() {
    const masterNoteList = useNoteList("master");
    const unresolvedNoteList = useNoteList("unresolved");
    const openNoteCreator = useOpenNoteCreatorModal();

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
            <DRecordLink src={today} variant="accent" />
            <Text
                onClick={() => openDRecordSearcher({ defaultTab: "byWeek", defaultWeekFrom: today })}
                variant="normal"
            >
                {">>"}
            </Text>
        </HStack>

        <HStack>
            <Icon
                name="square-pen"
                onClick={openNoteCreator}
            />
            <Icon
                name="search"
                onClick={() => {
                    UiUtilsFacades.alert("search")
                }}
            />
        </HStack>

        <Tabs
            tabs={{
                "Unresolved": <UnresolvedNoteListField
                    unresolvedNotes={unresolvedNoteList}
                />,
                "Master": <Field label="Master" labelSize="lg">
                    {masterNoteList && <NoteList
                        items={masterNoteList.value}
                        render={note => <NoteLink noteId={note.id} />}
                        style={{ "marginTop": 0, "marginBottom": "0.5rem", "marginLeft": "0.5rem", "paddingLeft": "1rem" }}
                    />}
                </Field>,
                "Active History": <Field label="Active History" labelSize="lg">
                    <ActiveOrbizFileHistory />
                </Field>
            }}
        />
    </VStack>
}