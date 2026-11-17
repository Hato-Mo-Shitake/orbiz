import { useCallback } from "react"
import { ModalProps } from "../../app/modal.types"
import { OrbizSpace } from "../../app/orbiz-space.types"
import { QueryMap } from "../../app/workflows"
import { OrbizSpaceContext, QueryContext } from "../context/context"
import { useOrbizSpace, useQuery } from "../context/use-context"
import { DRecordSearcher } from "../features/d-record/components/organism/d-record-searcher"


type Props = {
    orbizSpace: OrbizSpace,
    queryMap: QueryMap,
    // orbizResolver: OrbizResolver,
    // storeMap: StoreMap,
}

export function useOpenDRecordSearcherModal() {
    const queryMap = useQuery();
    const orbizSpace = useOrbizSpace();
    return useCallback(() => {
        orbizSpace.modal.open(renderDRecordSearcherModal, {
            orbizSpace,
            queryMap,
        });
    }, [queryMap, orbizSpace]);
}
export function renderDRecordSearcherModal({
    orbizSpace,
    queryMap,
    // orbizResolver,
    // storeMap,
    onClose
}: ModalProps<Props>) {
    return (
        // <StoreContext.Provider value={storeMap}>
        <OrbizSpaceContext.Provider value={orbizSpace}>
            <QueryContext.Provider value={queryMap}>
                <DRecordSearcher onDRecordOpened={() => {
                    onClose();
                }} />
            </QueryContext.Provider>
            {/* <OrbizResolverContext.Provider value={orbizResolver}> */}
            {/* </OrbizResolverContext.Provider> */}
        </OrbizSpaceContext.Provider>
        // </StoreContext.Provider>
    )
}