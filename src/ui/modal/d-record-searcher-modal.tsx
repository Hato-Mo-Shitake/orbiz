import { useCallback } from "react"
import { PlainDate } from "../../_shared/plain-date.vo"
import { ModalProps } from "../../app/modal.types"
import { OrbizResolver } from "../../app/orbiz-resolver.types"
import { OrbizSpace } from "../../app/orbiz-space.types"
import { IndexMap } from "../../app/stores/store.types"
import { CommandMap, QueryMap } from "../../app/workflows"
import { OrbizContext } from "../context/context"
import { useCommand, useIndex, useOrbizResolver, useOrbizSpace, useQuery } from "../context/use-context"
import { DRecordSearcher } from "../features/d-record/components/organism/d-record-searcher"


type Props = {
    orbizSpace: OrbizSpace,
    commandMap: CommandMap,
    queryMap: QueryMap,
    indexMap: IndexMap,
    orbizResolver: OrbizResolver,
    defaultTab?: "byWeek" | "byMonth",
    defaultWeekFrom?: PlainDate | null
    defaultMonth?: { y: number, m: number } | null
}

export function useOpenDRecordSearcherModal() {
    const queryMap = useQuery();
    const orbizSpace = useOrbizSpace();
    const indexMap = useIndex();
    const orbizResolver = useOrbizResolver();
    const commandMap = useCommand();
    return useCallback(({ defaultMonth, defaultWeekFrom, defaultTab }: {
        defaultWeekFrom?: PlainDate | null
        defaultMonth?: { y: number, m: number } | null,
        defaultTab?: "byWeek" | "byMonth",
    }) => {
        orbizSpace.modal.open(renderDRecordSearcherModal, {
            orbizSpace,
            orbizResolver,
            commandMap,
            indexMap,
            queryMap,
            defaultMonth,
            defaultWeekFrom,
            defaultTab
        });
    }, [queryMap, orbizSpace, indexMap, orbizResolver]);
}
export function renderDRecordSearcherModal({
    orbizSpace,
    commandMap,
    queryMap,
    orbizResolver,
    indexMap,
    defaultMonth,
    defaultWeekFrom,
    defaultTab,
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
            <DRecordSearcher
                defaultMonth={defaultMonth}
                defaultWeekFrom={defaultWeekFrom}
                defaultTab={defaultTab}
                onDRecordOpened={() => {
                    onClose();
                }} />
        </OrbizContext>
    )
}