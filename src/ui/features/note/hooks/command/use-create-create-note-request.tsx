import { useCallback } from "react";
import { AllAnyNoteMetadata, NewCreatoriumParams, NewFaqParams, NewGalleryNoteParams, NewKnowledgeNoteParams, NewMemoNoteParams, NewNoticeNoteParams, NewScheduleNoteParams, NewTaskNoteParams, NoteIdList, NoteKind, NoteName, NotePriority, NoteTagList, NoteWeight, TaskStatus } from "../../../../../domain/note";
import { useGetNoteIdsByName } from "../query/use-get-note-id-by-name";

export function useCreateCreateNoteRequest(

) {
    const getNoteIdsByName = useGetNoteIdsByName();

    return useCallback(({ name, kind, metadata }: {
        name: NoteName, kind: NoteKind, metadata: AllAnyNoteMetadata
    }) => {

        // const { name, kind, tags, semanticOutlinkNames, semanticDates, weight, priority } = params;

        // const noteName = name;

        const emptyIdList = NoteIdList.empty();
        const baseRequest = {
            name,
            tags: metadata.tags ?? NoteTagList.empty(),
            belongsTo: metadata.belongsTo ?? emptyIdList,
            references: metadata.references ?? emptyIdList,
        }

        const weight = metadata.weight ?? NoteWeight.from("standard");
        const priority = metadata.priority ?? NotePriority.from("normal");

        const startedAt = metadata.startedAt ?? null;
        const dueAt = metadata.dueAt ?? null;
        const resolvedAt = metadata.resolvedAt ?? null;



        switch (kind) {
            case "gallery": {
                const request: NewGalleryNoteParams = {
                    ...baseRequest,
                    kind: "gallery",
                    weight,
                    creators: metadata?.creators ?? emptyIdList
                }
                return request;

            }
            case "knowledge": {
                const request: NewKnowledgeNoteParams = {
                    ...baseRequest,
                    kind: "knowledge",
                    weight,
                }
                return request;
            }
            case "creatorium": {
                const request: NewCreatoriumParams = {
                    ...baseRequest,
                    kind: "creatorium",
                    weight,
                }
                return request;
            }
            case "faq": {
                const request: NewFaqParams = {
                    ...baseRequest,
                    kind: "faq",
                    resolvedAt,
                    weight,
                }
                return request;
            }

            case "task": {
                if (!startedAt) {
                    throw new Error("startedAt is empty.")
                }
                if (!dueAt) {
                    throw new Error("dueAt is empty.")
                }

                const request: NewTaskNoteParams = {
                    ...baseRequest,
                    kind: "task",
                    priority,
                    startedAt,
                    dueAt,
                    resolvedAt,
                    // NOTE: 一旦、作成時は固定でinProgressに。
                    // TODO: 後に再検討。
                    status: TaskStatus.from("inProgress"),
                }
                return request;
            }
            case "schedule": {
                if (!startedAt) {
                    throw new Error("startedAt is empty.")
                }
                const request: NewScheduleNoteParams = {
                    ...baseRequest,
                    kind: "schedule",
                    priority,
                    startedAt,
                    dueAt,
                    resolvedAt,
                }
                return request;
            }
            case "notice": {
                const request: NewNoticeNoteParams = {
                    ...baseRequest,
                    kind: "notice",
                    resolvedAt,
                    priority,
                }
                return request;
            }
            case "memo": {
                const request: NewMemoNoteParams = {
                    ...baseRequest,
                    kind: "memo",
                    resolvedAt,
                    priority,
                }
                return request;
            }
        }

    }, [getNoteIdsByName])
}