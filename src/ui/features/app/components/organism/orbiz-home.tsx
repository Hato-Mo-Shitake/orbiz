import { PlainDateList } from "../../../../../_shared/plain-date-list.vo";
import { Header } from "../../../../shared/components/atoms/header";
import { VStack } from "../../../../shared/components/atoms/stack";
import { Field } from "../../../../shared/components/molecules/field";
import { List } from "../../../../shared/components/molecules/list";
import { DRecordLink } from "../../../d-record/components/molecules/d-record-link";
import { NoteLink } from "../../../note/components/molecules/note-link";
import { useNoteList } from "../../../note/hooks/reactive/use-note-list";
import { useToday } from "../../hooks/reactive/use-today";

export function OrbizHome() {
    const topNoteList = useNoteList("topNote");
    const unresolvedNoteList = useNoteList("unresolved");

    const today = useToday();

    const thisWeek = PlainDateList.fromBetween({
        from: today.addWeeks(-1),
        to: today,
        operator: "<=_x_<"
    });

    return <VStack>
        <Header level={1}>Orbiz Home</Header>

        <Field label="Last Week" labelSize="lg">
            <DRecordLink src={today} />
            <List
                list={thisWeek.toArray().reverse()}
                renderNode={pd => <DRecordLink src={pd} />}
            />
        </Field>

        <Field label="Unresolved" labelSize="lg">
            {unresolvedNoteList && <List
                list={unresolvedNoteList.value}
                renderNode={note => <NoteLink noteId={note.id} />}
            />}
        </Field>

        <Field label="Top Notes" labelSize="lg">
            {topNoteList && <List
                list={topNoteList.value}
                renderNode={note => <NoteLink noteId={note.id} />}
            />}
        </Field>
    </VStack>
}