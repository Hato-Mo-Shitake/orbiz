import { IconName, WorkspaceLeaf } from "obsidian";
import { ReactNode } from "react";
import { OrbizResolver } from "../../../../app/orbiz-resolver.types";
import { OrbizSpace, ViewType } from "../../../../app/orbiz-space.types";
import { IssueStore } from "../../../../app/stores/issue-store";
import { LogStore } from "../../../../app/stores/log-store";
import { IndexMap } from "../../../../app/stores/store.types";
import { CommandMap, QueryMap } from "../../../../app/workflows";
import { OrbizContext } from "../../../../ui/context/context";
import { OrbizHome } from "../../../../ui/features/app/components/organism/orbiz-home";
import { BaseItemView } from "./base-item-view";

export class OrbizHomeView extends BaseItemView {
    constructor(
        leaf: WorkspaceLeaf,
        private readonly _indexMap: IndexMap,
        private readonly _commandMap: CommandMap,
        private readonly _queryMap: QueryMap,
        private readonly _orbizSpace: OrbizSpace,
        private readonly _orbizResolver: OrbizResolver,
        issueStore: IssueStore,
        logStore: LogStore,
    ) {
        super(leaf, issueStore, logStore);
    }

    getViewType(): ViewType {
        return "VIEW_TYPE_Orbiz_Home";
    }

    getIcon(): IconName {
        return "house";
    }

    getTargetNode(): ReactNode {
        return (
            <OrbizContext
                indexMap={this._indexMap}
                commandMap={this._commandMap}
                queryMap={this._queryMap}
                orbizSpace={this._orbizSpace}
                orbizResolver={this._orbizResolver}
            >
                <OrbizHome />
            </OrbizContext>
        )
    }
}