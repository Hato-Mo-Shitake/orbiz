import { useEffect, useState } from "react";
import { UtilsFacades } from "../../../../_shared/utils-facades";
import { NoteFilter, NoteTreeCollection } from "../../../../domain/note";
import { useOpenNoteFilterInputModal } from "../../../modal/note-filter-input-modal";

export function useFilterNoteTree(originalNoteTree: NoteTreeCollection | undefined) {
    const openModal = useOpenNoteFilterInputModal();

    const [filteredNoteTree, setFilteredNoteTree] = useState<NoteTreeCollection | undefined>(originalNoteTree);
    const [filter, setFilter] = useState<NoteFilter | undefined>(undefined);

    useEffect(() => {
        setFilteredNoteTree(originalNoteTree);
    }, [originalNoteTree]);

    const openModalAndHandleFilter = async () => {
        const newFilter = await openModal(filter);

        const now = UtilsFacades.clock.nowDateTime();
        setFilter(newFilter);
        if (newFilter) {
            setFilteredNoteTree(originalNoteTree?.filter(newFilter, now));
        } else {
            setFilteredNoteTree(originalNoteTree);
        }
    }

    return { filteredNoteTree, openModalAndHandleFilter }
}