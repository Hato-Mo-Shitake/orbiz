import { Fragment } from "react/jsx-runtime";
import { AnyNoteDS, NoteCollection } from "../../../../../domain/note";
import { DRecordId } from "../../../../../domain/note-sub/d-record";
import { HStack } from "../../../../shared/components/atoms/stack";
import { Text } from "../../../../shared/components/atoms/text";
import { Field } from "../../../../shared/components/molecules/field";
import { DRecordLink } from "../../../d-record/components/molecules/d-record-link";
import { NoteLink } from "./note-link";
import { NoteList } from "./note-list";
import { TaskStatusBadge } from "./task-status-badge";

export function UnresolvedNoteListField({ unresolvedNotes }: { unresolvedNotes: NoteCollection | undefined }) {

    const notesByKind = unresolvedNotes ? AnyNoteDS.groupNotesByKind(unresolvedNotes) : undefined;

    const taskNotes = notesByKind?.get("task");
    const scheduleNotes = notesByKind?.get("schedule");
    const noticeNotes = notesByKind?.get("notice");
    const memoNotes = notesByKind?.get("memo");
    const faqNotes = notesByKind?.get("faq");

    return <>
        <Field label="Unresolved" labelSize="lg">
            {noticeNotes && <Field label="notice">
                {renderNoteList(noticeNotes)}
            </Field>}
            {taskNotes && <Field label="task: due">
                <NoteListByDueAtField
                    notes={taskNotes}
                />
            </Field>}
            {scheduleNotes && <Field label="schedule: start">
                <NoteListByStartedAtField
                    notes={scheduleNotes}
                />
            </Field>}

            {memoNotes && <Field label="memo">
                {renderNoteList(memoNotes)}
            </Field>}
            {faqNotes && <Field label="faq">
                {renderNoteList(faqNotes)}
            </Field>}
        </Field>
    </>
}

function NoteListByStartedAtField({ notes }: {
    notes: NoteCollection | undefined
}) {
    const sortedNotes = notes?.sort({ type: "date", dateKey: "startedAt", order: "asc" });
    const notesByDate = sortedNotes ? AnyNoteDS.groupNotesByDate(sortedNotes, "startedAt") : undefined;

    const el = notesByDate ? Array.from(notesByDate.entries()).map(([date, notes]) => {
        return (
            <Fragment key={date === null ? "null" : date === undefined ? "undefined" : date}>
                {date === undefined ? (
                    <>
                        <Text>undefined</Text>
                        {renderNoteList(notes)}
                    </>
                ) : date === null ? (
                    <>
                        <Text>null</Text>
                        {renderNoteList(notes)}
                    </>
                ) : (
                    <>
                        <DRecordLink src={DRecordId.from(date)} variant="accent" />
                        {renderNoteList(notes)}
                    </>
                )}
            </Fragment>
        )
    }) : null;

    return el;
}

function NoteListByDueAtField({ notes }: {
    notes: NoteCollection | undefined
}) {
    const sortedNotes = notes?.sort({ type: "date", dateKey: "dueAt", order: "asc" });
    const notesByDate = sortedNotes ? AnyNoteDS.groupNotesByDate(sortedNotes, "dueAt") : undefined;

    const el = notesByDate ? Array.from(notesByDate.entries()).map(([date, notes]) => {
        return (
            <Fragment key={date === null ? "null" : date === undefined ? "undefined" : date}>
                {date === undefined ? (
                    <>
                        <Text>undefined</Text>
                        {renderNoteList(notes)}
                    </>
                ) : date === null ? (
                    <>
                        <Text>null</Text>
                        {renderNoteList(notes)}
                    </>
                ) : (
                    <>
                        <DRecordLink src={DRecordId.from(date)} variant="accent" />
                        {renderNoteList(notes)}
                    </>
                )}
            </Fragment>
        )
    }) : null;

    return el;
}

function renderNoteList(notes: NoteCollection) {
    return <NoteList
        items={AnyNoteDS.toTreeBySemanticLink(notes, "belongsTo")}
        render={(note) => {
            return <HStack gap={1}>
                {AnyNoteDS.hasTaskStatus(note) && <TaskStatusBadge note={note} />}
                <NoteLink noteId={note.id} variant="link" />
            </HStack>
        }}
        style={{ "marginTop": 0, "marginBottom": "0.5rem", "marginLeft": "0.5rem", "paddingLeft": "1rem" }}
    />
}