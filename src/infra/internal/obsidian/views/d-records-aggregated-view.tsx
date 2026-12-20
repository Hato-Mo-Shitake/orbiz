import { WorkspaceLeaf } from "obsidian";
import { ReactNode } from "react";
import { OrbizResolver } from "../../../../app/orbiz-resolver.types";
import { OrbizSpace, ViewType } from "../../../../app/orbiz-space.types";
import { IndexMap, StoreMap } from "../../../../app/stores/store.types";
import { CommandMap, QueryMap } from "../../../../app/workflows";
import { OrbizContext } from "../../../../ui/context/context";
import { DRecordsAggregated } from "../../../../ui/features/app/components/molecules/d-records-aggregated";
import { BaseItemView } from "./base-item-view";

export class DRecordsAggregatedView extends BaseItemView {
    constructor(
        leaf: WorkspaceLeaf,
        private readonly _queryMap: QueryMap,
        private readonly _commandMap: CommandMap,
        private readonly _orbizSpace: OrbizSpace,
        private readonly _orbizResolver: OrbizResolver,
        storeMap: StoreMap,
        private readonly _indexMap: IndexMap,
    ) {
        super(leaf, storeMap.issueStore, storeMap.logStore);
    }

    getViewType(): ViewType {
        return "VIEW_TYPE_DRecordsAggregated";
    }

    getIcon() {
        return "layers";
    }

    getTargetNode(): ReactNode {
        return (
            // <QueryContext.Provider value={this._queryMap}>
            //     <OrbizSpaceContext.Provider value={this._orbizSpace}>
            //         <StoreContext.Provider value={this._storeMap} >
            <OrbizContext
                orbizResolver={this._orbizResolver}
                orbizSpace={this._orbizSpace}
                commandMap={this._commandMap}
                queryMap={this._queryMap}
                indexMap={this._indexMap}
            >
                <DRecordsAggregated />
            </OrbizContext>
            //         </StoreContext.Provider>
            //     </OrbizSpaceContext.Provider>
            // </QueryContext.Provider>
        )
    }
}