import { useCallback } from "react"
import { ModalProps } from "../../app/modal.types"
import { OrbizResolver } from "../../app/orbiz-resolver.types"
import { OrbizSpace } from "../../app/orbiz-space.types"
import { IndexMap } from "../../app/stores/store.types"
import { CommandMap, QueryMap } from "../../app/workflows"
import { OrbizContext } from "../context/context"
import { useCommand, useIndex, useOrbizResolver, useOrbizSpace, useQuery } from "../context/use-context"
import { DRecordsAggregated } from "../features/app/components/molecules/d-records-aggregated"


type Props = {
    orbizSpace: OrbizSpace,
    commandMap: CommandMap,
    queryMap: QueryMap,
    indexMap: IndexMap,
    orbizResolver: OrbizResolver,
}

export function useOpenDRecordsAggregatedModal() {
    const queryMap = useQuery();
    const orbizSpace = useOrbizSpace();
    const indexMap = useIndex();
    const orbizResolver = useOrbizResolver();
    const commandMap = useCommand();
    return useCallback(() => {
        orbizSpace.modal.open(renderDRecordsAggregatedModal, {
            orbizSpace,
            orbizResolver,
            commandMap,
            indexMap,
            queryMap,
        });
    }, [queryMap, orbizSpace, indexMap, orbizResolver]);
}
export function renderDRecordsAggregatedModal({
    orbizSpace,
    commandMap,
    queryMap,
    orbizResolver,
    indexMap,
    onClose
}: ModalProps<Props>) {
    return (
        <OrbizContext
            orbizResolver={orbizResolver}
            orbizSpace={orbizSpace}
            commandMap={commandMap}
            queryMap={queryMap}
            indexMap={indexMap}
        >
            <DRecordsAggregated onOpened={() => {
                onClose();
            }} />
        </OrbizContext>
    )
}