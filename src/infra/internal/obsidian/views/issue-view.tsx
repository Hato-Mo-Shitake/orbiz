import { WorkspaceLeaf } from "obsidian";
import { ReactNode } from "react";
import { OrbizResolver } from "../../../../app/orbiz-resolver.types";
import { OrbizSpace, ViewType } from "../../../../app/orbiz-space.types";
import { StoreMap } from "../../../../app/stores/store.types";
import { QueryMap } from "../../../../app/workflows";
import { OrbizContext } from "../../../../ui/context/context";
import { IssuesDisplay } from "../../../../ui/features/app/components/organism/issues-display";
import { BaseItemView } from "./base-item-view";

export class IssueView extends BaseItemView {
    constructor(
        leaf: WorkspaceLeaf,
        private readonly _queryMap: QueryMap,
        private readonly _orbizSpace: OrbizSpace,
        private readonly _storeMap: StoreMap,
        private readonly _orbizResolver: OrbizResolver,
    ) {
        super(leaf, _storeMap.issueStore, _storeMap.logStore);
    }

    getViewType(): ViewType {
        return "VIEW_TYPE_Issue";
    }

    getIcon() {
        return "bug";
    }

    getTargetNode(): ReactNode {
        return (
            // <QueryContext.Provider value={this._queryMap}>
            //     <OrbizSpaceContext.Provider value={this._orbizSpace}>
            //         <StoreContext.Provider value={this._storeMap} >
            <OrbizContext
                storeMap={this._storeMap}
                orbizSpace={this._orbizSpace}
                orbizResolver={this._orbizResolver}
                queryMap={this._queryMap}
            >
                <IssuesDisplay />
            </OrbizContext>
            //         </StoreContext.Provider>
            //     </OrbizSpaceContext.Provider>
            // </QueryContext.Provider>
        )
    }
}