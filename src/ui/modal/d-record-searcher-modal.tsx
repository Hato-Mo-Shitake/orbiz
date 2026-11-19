import { useCallback } from "react"
import { ModalProps } from "../../app/modal.types"
import { OrbizResolver } from "../../app/orbiz-resolver.types"
import { OrbizSpace } from "../../app/orbiz-space.types"
import { IndexMap } from "../../app/stores/store.types"
import { QueryMap } from "../../app/workflows"
import { OrbizContext } from "../context/context"
import { useIndex, useOrbizResolver, useOrbizSpace, useQuery } from "../context/use-context"
import { DRecordSearcher } from "../features/d-record/components/organism/d-record-searcher"


type Props = {
    orbizSpace: OrbizSpace,
    queryMap: QueryMap,
    indexMap: IndexMap,
    orbizResolver: OrbizResolver,
}

export function useOpenDRecordSearcherModal() {
    const queryMap = useQuery();
    const orbizSpace = useOrbizSpace();
    const indexMap = useIndex();
    const orbizResolver = useOrbizResolver();
    return useCallback(() => {
        orbizSpace.modal.open(renderDRecordSearcherModal, {
            orbizSpace,
            orbizResolver,
            indexMap,
            queryMap,
        });
    }, [queryMap, orbizSpace, indexMap, orbizResolver]);
}
export function renderDRecordSearcherModal({
    orbizSpace,
    queryMap,
    orbizResolver,
    indexMap,
    onClose
}: ModalProps<Props>) {
    return (
        <OrbizContext
            orbizResolver={orbizResolver}
            orbizSpace={orbizSpace}
            queryMap={queryMap}
            indexMap={indexMap}
        >
            <DRecordSearcher onDRecordOpened={() => {
                onClose();
            }} />
        </OrbizContext>
    )
}