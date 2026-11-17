import { useContext } from "react";
import { IssueError } from "../../_shared/error";
import { IoMap } from "../../app/io/io.types";
import { OrbizResolver } from "../../app/orbiz-resolver.types";
import { OrbizSpace } from "../../app/orbiz-space.types";
import { IndexMap } from "../../app/stores/store.types";
import { CommandMap, QueryMap } from "../../app/workflows";
import { CommandContext, IndexContext, IoContext, OrbizResolverContext, OrbizSpaceContext, QueryContext, StoreContext, UiStoreMap } from "./context";


export const useCommand = (): CommandMap => {
    const command = useContext(CommandContext);
    if (command === undefined) {
        throw new IssueError({
            title: "Uninitialized CommandContext",
            message: "Uninitialized CommandContext in useCommand()",
            location: "useCommand()",
            layer: "ui",
        });
    }
    return command;
}
export const useQuery = (): QueryMap => {
    const query = useContext(QueryContext);
    if (query === undefined) {
        throw new IssueError({
            title: "Uninitialized QueryContext",
            message: "Uninitialized QueryContext in useQuery()",
            location: "useQuery()",
            layer: "ui",
        });
    }
    return query;
}

export const useIndex = (): IndexMap => {
    const index = useContext(IndexContext);
    if (index === undefined) {
        throw new IssueError({
            title: "Uninitialized IndexContext",
            message: "Uninitialized IndexContext in useIndex()",
            location: "useIndex()",
            layer: "ui",
        });
    }
    return index;
}
export const useStore = (): UiStoreMap => {
    const store = useContext(StoreContext);
    if (store === undefined) {
        throw new IssueError({
            title: "Uninitialized StoreContext",
            message: "Uninitialized StoreContext in useStore()",
            location: "useStore()",
            layer: "ui",
        });
    }
    return store;
}
export const useIo = (): IoMap => {
    const repo = useContext(IoContext);
    if (repo === undefined) {
        throw new IssueError({
            title: "Uninitialized RepositoryContext",
            message: "Uninitialized RepositoryContext in useIo()",
            location: "useIo()",
            layer: "ui",
        });
    }
    return repo;
}
export const useOrbizSpace = (): OrbizSpace => {
    const ws = useContext(OrbizSpaceContext);
    if (ws === undefined) {
        throw new IssueError({
            title: "Uninitialized OrbizSpace",
            message: "Uninitialized OrbizSpace in useOrbizSpace()",
            location: "useOrbizSpace()",
            layer: "ui",
        });
    }
    return ws;
}
export const useOrbizResolver = (): OrbizResolver => {
    const ws = useContext(OrbizResolverContext);
    if (ws === undefined) {
        throw new IssueError({
            title: "Uninitialized OrbizResolverContext",
            message: "Uninitialized OrbizResolverContext in useOrbizResolver()",
            location: "useOrbizResolver()",
            layer: "ui",
        });
    }
    return ws;
}