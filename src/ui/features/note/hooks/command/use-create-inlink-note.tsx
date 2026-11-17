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
            options: noteSemanticOutlinkKeysMap[rootNote.kind].map(k => ({ label: k, value: k })),
        });
        if (linkKey === undefined) {
            return;
        }

        const semanticOutlinks = {
            [linkKey as AnyNoteSemanticOutlinksKey]: NoteIdList.fromNoteIdArray([rootNote.id])
        }

        openNoteCreator({
            defaultParams: {
                kind: rootNote.kind,
                semanticOutlinks
            },
            onCreated: async (outlinkNote) => {
                await orbizSpace.openFile(outlinkNote.path);
            }
        });
    }, [openSelectInput, openNoteCreator, addNoteOutlink, orbizSpace])
}