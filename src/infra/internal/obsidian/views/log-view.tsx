import { WorkspaceLeaf } from "obsidian";
import { ReactNode } from "react";
import { OrbizResolver } from "../../../../app/orbiz-resolver.types";
import { OrbizSpace, ViewType } from "../../../../app/orbiz-space.types";
import { StoreMap } from "../../../../app/stores/store.types";
import { QueryMap } from "../../../../app/workflows";
import { OrbizContext } from "../../../../ui/context/context";
import { LogsDisplay } from "../../../../ui/features/app/components/organism/logs-display";
import { BaseItemView } from "./base-item-view";

export class LogView extends BaseItemView {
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
        return "VIEW_TYPE_Log";
    }

    getIcon() {
        return "scroll-text";
    }

    getTargetNode(): ReactNode {
        return (
            <OrbizContext
                queryMap={this._queryMap}
                orbizSpace={this._orbizSpace}
                storeMap={this._storeMap}
                orbizResolver={this._orbizResolver}
            >
                <LogsDisplay />
            </OrbizContext>
        )
    }
}