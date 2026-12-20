import { ReactNode } from "react";
import { Fragment } from "react/jsx-runtime";
import { AnyNoteDS, NoteCollection, NoteKind } from "../../../../../domain/note";
import { DRecordId } from "../../../../../domain/note-sub/d-record";
import { HStack } from "../../../../shared/components/atoms/stack";
import { Text } from "../../../../shared/components/atoms/text";
import { Tabs } from "../../../../shared/components/layouts/tabs";
import { Field } from "../../../../shared/components/molecules/field";
import { DRecordLink } from "../../../d-record/components/molecules/d-record-link";
import { NoteLink } from "./note-link";
import { NoteList } from "./note-list";
import { TaskStatusBadge } from "./task-status-badge";

const kinds = [
    "notice",
    "task",
    "schedule",
    "memo",
    "faq"
] as const;
export function UnresolvedNoteListField({ unresolvedNotes }: { unresolvedNotes: NoteCollection | undefined }) {

    const notesByKind = unresolvedNotes ? AnyNoteDS.groupNotesByKind(unresolvedNotes) : undefined;

    // const taskNotes = notesByKind?.get("task");
    // const scheduleNotes = notesByKind?.get("schedule");
    // const noticeNotes = notesByKind?.get("notice");
    // const memoNotes = notesByKind?.get("memo");
    // const faqNotes = notesByKind?.get("faq");

    const tabs: Partial<Record<NoteKind, ReactNode>> = {};
    for (const kind of kinds) {
        const notes = notesByKind?.get(kind);
        if (notes === undefined || notes.isEmpty()) continue;

        switch (kind) {
            case "notice": {
                tabs[kind] = <Field label="notice">
                    {renderNoteList(notes)}
                </Field>;
                break;
            }
            case "task": {
                tabs[kind] = <Field label="task: due">
                    <NoteListByDueAtField
                        notes={notes}
                    />
                </Field>;
                break;
            }
            case "schedule": {
                tabs[kind] = <Field label="schedule: start">
                    <NoteListByStartedAtField
                        notes={notes}
                    />
                </Field>;
                break;
            }
            case "memo": {
                tabs[kind] = <Field label="memo">
                    {renderNoteList(notes)}
                </Field>;
                break;
            }
            case "faq": {
                tabs[kind] = <Field label="faq">
                    {renderNoteList(notes)}
                </Field>;
                break;
            }
        }
    }

    return <>
        <Field label="Unresolved" labelSize="lg">
            {Object.keys(tabs).length === 0 ?
                <Text>No Unresolved</Text>
                : <Tabs
                    tabs={tabs}
                />
            }
        </Field>
    </>

    // return <>
    //     <Field label="Unresolved" labelSize="lg">
    //         {noticeNotes && <Field label="notice">
    //             {renderNoteList(noticeNotes)}
    //         </Field>}
    //         {taskNotes && <Field label="task: due">
    //             <NoteListByDueAtField
    //                 notes={taskNotes}
    //             />
    //         </Field>}
    //         {scheduleNotes && <Field label="schedule: start">
    //             <NoteListByStartedAtField
    //                 notes={scheduleNotes}
    //             />
    //         </Field>}

    //         {memoNotes && <Field label="memo">
    //             {renderNoteList(memoNotes)}
    //         </Field>}
    //         {faqNotes && <Field label="faq">
    //             {renderNoteList(faqNotes)}
    //         </Field>}
    //     </Field>
    // </>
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