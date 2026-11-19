import { useCallback } from "react";
import { AnyNote, AnyNoteSemanticOutlinksKey, NoteIdList, noteSemanticOutlinkKeysMap } from "../../../../../domain/note";
import { useOrbizSpace } from "../../../../context/use-context";
import { useOpenNoteCreatorModal } from "../../../../modal/note-creator-modal";
import { useOpenSelectInputModal } from "../../../../modal/select-input-modal";
import { useAddNoteOutlink } from "./use-add-note-outlink";

export function useCreateInlinkNote() {
    const openSelectInput = useOpenSelectInputModal();
    const openNoteCreator = useOpenNoteCreatorModal();
    const addNoteOutlink = useAddNoteOutlink();
    const orbizSpace = useOrbizSpace();

    return useCallback(async (rootNote: AnyNote) => {
        const linkKey = await openSelectInput({
            title: "Select outlink key",
            options: noteSemanticOutlinkKeysMap[rootNote.kind],
        });
        if (linkKey === undefined) {
            return;
        }

        openNoteCreator({
            defaultParams: {
                kind: rootNote.kind,
                [linkKey as AnyNoteSemanticOutlinksKey]: NoteIdList.fromNoteIdArray([rootNote.id])
            },
            onCreated: async (outlinkNote) => {
                await orbizSpace.openFile(outlinkNote.path);
            }
        });
    }, [openSelectInput, openNoteCreator, addNoteOutlink, orbizSpace])
}