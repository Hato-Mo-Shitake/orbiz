import { AnyNote, AnyNoteDS } from "../../../../../domain/note";
import { Badge } from "../../../../shared/components/atoms/badge";
import { Icon } from "../../../../shared/components/atoms/icon";
import { HStack, VStack } from "../../../../shared/components/atoms/stack";
import { useResolveNoteNow } from "../../../note/hooks/command/use-resolve-note-now";
import { useNoteDueAt, useNoteResolvedAt, useNoteStartedAt } from "../../../note/hooks/reactive/use-note-date-attr";
import { DRecordLink } from "./d-record-link";

type Props = {
    note: AnyNote
}

export function NoteTermDateField({ note }: Props) {
    const startedAt = useNoteStartedAt(note);
    const dueAt = useNoteDueAt(note);
    const resolvedAt = useNoteResolvedAt(note);
    const resolve = useResolveNoteNow();

    if (!AnyNoteDS.hasResolvedAt(note)) return null

    return <VStack style={{ marginTop: "0.5rem" }}>
        <HStack>
            {resolvedAt ?
                <>
                    <Icon name="circle-check-big" />
                    <DRecordLink src={resolvedAt} format="yyyy-MM-dd HH:mm(JaE)" />
                </>
                : <Badge label="unresolved" variant="outline" colorSchema="warning" size="md" onClick={async () => {
                    await resolve(note.id)
                }} />
            }
        </HStack>
        {AnyNoteDS.hasStartedAt(note) && AnyNoteDS.hasDueAt(note) && <HStack>
            <Icon name="calendar-check-2" />
            {startedAt ? <DRecordLink src={startedAt} format="yyyy-MM-dd HH:mm(JaE)" /> : "empty"}
            <Icon
                name="arrow-right-from-line"
            />
            {dueAt ? <DRecordLink src={dueAt} format="yyyy-MM-dd HH:mm(JaE)" /> : "empty"}
        </HStack>}
    </VStack>
}