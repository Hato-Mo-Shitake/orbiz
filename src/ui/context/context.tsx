import { createContext, ReactNode } from "react";
import { IoMap } from "../../app/io/io.types";
import { OrbizResolver } from "../../app/orbiz-resolver.types";
import { OrbizSpace } from "../../app/orbiz-space.types";
import { IssueStore } from "../../app/stores/issue-store";
import { LatestActiveOrbizFileStore } from "../../app/stores/latest-active-orbiz-file-store";
import { LogStore } from "../../app/stores/log-store";
import { IndexMap, StoreMap } from "../../app/stores/store.types";
import { CommandMap, QueryMap } from "../../app/workflows";

export const CommandContext = createContext<CommandMap | undefined>(undefined);
export const QueryContext = createContext<QueryMap | undefined>(undefined);

export const IndexContext = createContext<IndexMap | undefined>(undefined);

export type UiStoreMap = {
    latestActiveOrbizFileStore: LatestActiveOrbizFileStore,
    issueStore: IssueStore,
    logStore: LogStore,
}
export const StoreContext = createContext<UiStoreMap | undefined>(undefined);

export const IoContext = createContext<IoMap | undefined>(undefined);

export const OrbizSpaceContext = createContext<OrbizSpace | undefined>(undefined);
export const OrbizResolverContext = createContext<OrbizResolver | undefined>(undefined);

export function OrbizContext({
    children,
    storeMap, indexMap,
    commandMap, queryMap,
    orbizResolver, orbizSpace,
}: {
    children: ReactNode,
    storeMap?: StoreMap,
    indexMap?: IndexMap,
    commandMap?: CommandMap,
    queryMap?: QueryMap,
    orbizResolver?: OrbizResolver,
    orbizSpace?: OrbizSpace
}) {
    return (
        <OrbizResolverContext.Provider value={orbizResolver}>
            <StoreContext.Provider value={storeMap}>
                <IndexContext.Provider value={indexMap}>
                    <CommandContext.Provider value={commandMap}>
                        <QueryContext.Provider value={queryMap}>
                            <OrbizSpaceContext.Provider value={orbizSpace}>
                                {children}
                            </OrbizSpaceContext.Provider>
                        </QueryContext.Provider>
                    </CommandContext.Provider>
                </IndexContext.Provider>
            </StoreContext.Provider>
        </OrbizResolverContext.Provider>
    )
}