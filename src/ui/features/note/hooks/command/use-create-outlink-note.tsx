import { useCallback } from "react";
import { AnyNoteSemanticOutlinksKey, anyNoteSemanticOutlinksKeys, NoteId, NoteKind, noteSemanticOutlinkKeysMap } from "../../../../../domain/note";
import { useOrbizSpace } from "../../../../context/use-context";
import { useOpenNoteCreatorModal } from "../../../../modal/note-creator-modal";
import { useOpenSelectInputModal } from "../../../../modal/select-input-modal";
import { noteSemanticLinkLabelMap } from "../../components/note.const";
import { useAddNoteOutlink } from "./use-add-note-outlink";

export function useCreateOutlinkNote() {
    const openSelectInput = useOpenSelectInputModal();
    const openNoteCreator = useOpenNoteCreatorModal();
    const addNoteOutlink = useAddNoteOutlink();
    const orbizSpace = useOrbizSpace();

    return useCallback(async (rootNoteId: NoteId, defaultKind?: NoteKind) => {
        const linkKeys = defaultKind ? noteSemanticOutlinkKeysMap[defaultKind] : anyNoteSemanticOutlinksKeys;
        const linkKey = await openSelectInput({
            title: "Select outlink key",
            options: linkKeys.map(key => ({ value: key, label: noteSemanticLinkLabelMap["outlink"][key] })),
        });
        if (linkKey === undefined) {
            return;
        }

        openNoteCreator({
            defaultParams: {
                kind: defaultKind,
            },
            onCreated: async (outlinkNote) => {
                await addNoteOutlink({
                    noteId: rootNoteId,
                    key: linkKey as AnyNoteSemanticOutlinksKey,
                    addId: outlinkNote.id
                })
                await orbizSpace.openFile(outlinkNote.path);
            }
        });
    }, [openSelectInput, openNoteCreator, addNoteOutlink, orbizSpace])
}