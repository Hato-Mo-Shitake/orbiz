/* eslint-disable no-restricted-imports -- bootstrap内は許可 */

import { MarkdownView, Modal, Plugin } from "obsidian";
import { UiUtilsFacades } from "../_shared/ui-utils-facades";
import { UtilsFacades } from "../_shared/utils-facades";
import { ClockImpl } from "../infra/internal/impls/clock";
import { IdGeneratorImpl } from "../infra/internal/impls/id-generator";
import { HandleUnload } from "../main";
import { registerEvent } from "./register-event";
import { registerUi } from "./register-ui";
import { registerUiCommand } from "./register-ui-command";
import { resolveDependencies } from "./resolve-dependencies";
import { onMarkdownViewActive } from "./use-cases";

export async function loadOrbiz(
    plugin: Plugin
): Promise<HandleUnload> {
    try {
        UtilsFacades.initialize({
            clock: new ClockImpl(),
            idGenerator: new IdGeneratorImpl(),
        });
        UiUtilsFacades.setApp(plugin.app);

        const deps = await resolveDependencies(plugin);

        registerUi(
            plugin,
            deps.storeMap,
            deps.indexMap,
            deps.commandMap,
            deps.queryMap,
            deps.orbizResolver,
            deps.orbizSpace
        );

        const unload = registerEvent(
            deps.storeMap,
            deps.indexMap,
            deps.commandMap,
            deps.queryMap,
            plugin,
            deps.orbizResolver,
            deps.orbizSpace,
            deps.orbizFileCache
        );

        registerUiCommand(
            plugin,
            deps.orbizSpace,
            deps.storeMap,
            // deps.ioMap,
            deps.commandMap,
            deps.queryMap,
            deps.indexMap,
            deps.orbizResolver,
        );

        const leaves = plugin.app.workspace.getLeavesOfType("markdown");
        for (const leaf of leaves) {
            const view = leaf.view;
            if (!(view instanceof MarkdownView)) continue;
            const viewEl = view.containerEl;
            viewEl.addClass("orbiz-view")
        }

        const activeView = plugin.app.workspace.getActiveViewOfType(MarkdownView);
        if (activeView) {
            onMarkdownViewActive(
                activeView,
                deps.orbizResolver,
                deps.storeMap.activeOrbizFileHistoryStore,
            )
        }

        // const pathString = activeView?.file?.path;

        // if (pathString) {
        //     const path = Path.from(pathString);
        //     const id = deps.orbizResolver.findId(path);

        //     if (pathString.startsWith(ORBIZ) && id) {
        //         deps.storeMap.activeOrbizFileHistoryStore.set(id)
        //         // deps.storeMap.latestActiveOrbizFileStore.setActivePath(path);
        //     }
        // }

        return async () => {
            await unload();
        }
    } catch (e) {
        let alertMsg = "unknown error";
        if (e instanceof Error) {
            alertMsg = e.message;
            console.error(e.stack);
        }

        const modal = new Modal(plugin.app);
        modal.setTitle("Error");
        modal.contentEl.setText(`Failed to initialize orbiz: ${alertMsg}`);
        modal.open();

        return async () => {

        }
    }
}

/* eslint-enable -- 終了*/