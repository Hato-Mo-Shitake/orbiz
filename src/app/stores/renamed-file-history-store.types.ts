import { Listener, Unsubscribe } from "../../_shared/types";

export type RenamedFileInfo = {
    oldPath: string,
    newPath: string,
}

export interface RenamedFileHistoryIndex {
    get(): readonly string[];
    subscribe(listener: Listener): Unsubscribe;
}