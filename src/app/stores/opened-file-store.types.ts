import { Listener, Unsubscribe } from "../../_shared/types";

export interface OpenedFileIndex {
    getPaths(): ReadonlySet<string>;
    subscribe(listener: Listener): Unsubscribe
}