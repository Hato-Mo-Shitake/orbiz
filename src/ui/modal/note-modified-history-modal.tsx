import { useCallback } from "react";
import { ModalProps } from "../../app/modal.types";
import { OrbizResolver } from "../../app/orbiz-resolver.types";
import { OrbizSpace } from "../../app/orbiz-space.types";
import { IndexMap } from "../../app/stores/store.types";
import { QueryMap } from "../../app/workflows";
import { OrbizContext } from "../context/context";
import { useIndex, useOrbizResolver, useOrbizSpace, useQuery } from "../context/use-context";
import { NoteModifiedHistory } from "../features/note/components/molecules/note-modified-history";
import { Header } from "../shared/components/atoms/header";

type Props = {
    orbizSpace: OrbizSpace,
    queryMap: QueryMap,
    indexMap: IndexMap,
    orbizResolver: OrbizResolver,
}


export function useNoteModifiedHistoryModal() {
    const queryMap = useQuery();
    const orbizSpace = useOrbizSpace();
    const indexMap = useIndex();
    const orbizResolver = useOrbizResolver();

    return useCallback(() => {
        orbizSpace.modal.open(renderNoteModifiedHistoryModal, {
            orbizSpace,
            orbizResolver,
            indexMap,
            queryMap,
        });
    }, [queryMap, orbizSpace, indexMap, orbizResolver]);
}

export function renderNoteModifiedHistoryModal({
    orbizResolver,
    queryMap,
    orbizSpace,
    indexMap,
    onClose
}: ModalProps<Props>) {
    return <OrbizContext
        orbizResolver={orbizResolver}
        orbizSpace={orbizSpace}
        queryMap={queryMap}
        indexMap={indexMap}
    >
        <Header level={2}>Note Modified History</Header>
        <NoteModifiedHistory onClose={onClose} />
    </OrbizContext>
}