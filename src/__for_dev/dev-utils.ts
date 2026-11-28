/* eslint-disable -- 開発用 */

import { Plugin } from "obsidian";
import { $_isDev } from "../_shared/const";
import { StoreMap } from "../app/stores/store.types";
import { ObsidianOrbizFileCache } from "../infra/internal/obsidian/orbiz-file-cache";

export class DevUtils {
    static consoleLog(...data: any[]) {
        if (!$_isDev) return;
        console.log(data);
    }

    static registerDevUiCommand({
        plugin,
        storeMap,
        orbizFileCache,
    }: { plugin: Plugin, storeMap: StoreMap, orbizFileCache: ObsidianOrbizFileCache }): void {
        if (!$_isDev) return;

        plugin.addCommand({
            id: "check-note-registry",
            name: "Check note-registry",
            callback: () => {
                console.log("note-registry:")
                console.log((storeMap.noteStore as any)._registry);
            }
        });
        plugin.addCommand({
            id: "check-file-cache",
            name: "Check file-cache",
            callback: () => {
                console.log("file-cache:")
                console.log(orbizFileCache);
            }
        });
    }
}