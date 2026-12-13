import { useCallback } from "react";
import { AnyNoteSemanticOutlinksKey, anyNoteSemanticOutlinksKeys, NoteId, NoteIdList, NoteKind, noteSemanticOutlinkKeysMap } from "../../../../../domain/note";
import { useOrbizSpace } from "../../../../context/use-context";
import { useOpenNoteCreatorModal } from "../../../../modal/note-creator-modal";
import { useOpenSelectInputModal } from "../../../../modal/select-input-modal";
import { noteSemanticLinkLabelMap } from "../../components/note.const";
import { useAddNoteOutlink } from "./use-add-note-outlink";

export function useCreateInlinkNote() {
    const openSelectInput = useOpenSelectInputModal();
    const openNoteCreator = useOpenNoteCreatorModal();
    const addNoteOutlink = useAddNoteOutlink();
    const orbizSpace = useOrbizSpace();

    return useCallback(async (rootNoteId: NoteId, defaultKind?: NoteKind) => {

        const linkKeys = defaultKind ? noteSemanticOutlinkKeysMap[defaultKind] : anyNoteSemanticOutlinksKeys;

        const linkKey = await openSelectInput({
            title: "Select inlink key",
            options: linkKeys.map(key => ({ value: key, label: noteSemanticLinkLabelMap["inlink"][key] })),
        });
        if (linkKey === undefined) {
            return;
        }

        openNoteCreator({
            defaultParams: {
                kind: defaultKind,
                [linkKey as AnyNoteSemanticOutlinksKey]: NoteIdList.fromNoteIdArray([rootNoteId])
            },
            onCreated: async (outlinkNote) => {
                await orbizSpace.openFile(outlinkNote.path);
            }
        });
    }, [openSelectInput, openNoteCreator, addNoteOutlink, orbizSpace])
}