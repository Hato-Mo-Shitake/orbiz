/* eslint-disable no-restricted-imports -- bootstrap内は許可 */

import { Plugin } from "obsidian";
import { OrbizResolver } from "../app/orbiz-resolver.types";
import { OrbizSpace } from "../app/orbiz-space.types";
import { IndexMap, StoreMap } from "../app/stores/store.types";
import { CommandMap, QueryMap } from "../app/workflows";
import { DRecordsAggregatedView } from "../infra/internal/obsidian/views/d-records-aggregated-view";
import { IssueView } from "../infra/internal/obsidian/views/issue-view";
import { LatestActiveOrbizFileSideView } from "../infra/internal/obsidian/views/latest-active-orbiz-file-side-view";
import { LogView } from "../infra/internal/obsidian/views/log-view";
import { OrbizHomeView } from "../infra/internal/obsidian/views/orbiz-home";

export const registerUi = (
    plugin: Plugin,
    storeMap: StoreMap,
    // ioMap: IoMap,
    indexMap: IndexMap,
    commandMap: CommandMap,
    queryMap: QueryMap,
    orbizResolver: OrbizResolver,
    orbizSpace: OrbizSpace,
) => {

    plugin.registerView(
        "VIEW_TYPE_Orbiz_Home",
        (leaf) => new OrbizHomeView(leaf,
            indexMap,
            commandMap,
            queryMap,
            orbizSpace,
            orbizResolver,
            storeMap.issueStore,
            storeMap.logStore,
        )
    );

    plugin.registerView(
        "VIEW_TYPE_Latest_Active_OrbizFile_Side",
        (leaf) => new LatestActiveOrbizFileSideView(leaf,
            indexMap,
            commandMap,
            queryMap,
            orbizSpace,
            orbizResolver,
            storeMap.issueStore,
            storeMap.logStore,
        )
    );

    plugin.registerView(
        "VIEW_TYPE_Issue",
        (leaf) => new IssueView(leaf,
            queryMap,
            orbizSpace,
            storeMap,
            orbizResolver
        )
    );

    plugin.registerView(
        "VIEW_TYPE_Log",
        (leaf) => new LogView(leaf,
            queryMap,
            orbizSpace,
            storeMap,
            orbizResolver
        )
    );

    plugin.registerView(
        "VIEW_TYPE_DRecordsAggregated",
        (leaf) => new DRecordsAggregatedView(leaf,
            queryMap,
            commandMap,
            orbizSpace,
            orbizResolver,
            storeMap,
            indexMap
        )
    );
}

/* eslint-enable -- 終了 */