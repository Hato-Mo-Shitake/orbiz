import { MarkdownView } from "obsidian";
import { Path } from "../_shared/path.vo";
import { extractBaseNameFromPath } from "../_shared/utils";
import { OrbizResolver } from "../app/orbiz-resolver.types";
import { ActiveOrbizFileHistoryStore } from "../app/stores/active-orbiz-file-history-store";
import { OrbizSettingIndex } from "../app/stores/orbiz-setting-store.types";
import { DRecordId } from "../domain/note-sub/d-record";

export function onMarkdownViewActive(
    view: MarkdownView,
    orbizResolver: OrbizResolver,
    activeOrbizFileHistoryStore: ActiveOrbizFileHistoryStore,
    orbizSettingIndex: OrbizSettingIndex,
) {
    const path = view.file?.path;
    const containerEl = view.containerEl;
    if (path?.startsWith(orbizSettingIndex.getSpaceFolder().value)) {
        const id = orbizResolver.findId(Path.from(path));
        if (id) {
            activeOrbizFileHistoryStore.set(id);
        }

        const displayName = id instanceof DRecordId
            ? id.toString("yyyy/MM/dd(JaE)")
            : extractBaseNameFromPath(path);

        containerEl.addClass("orbiz-view");
        const inlineTitleEl = containerEl.querySelector(".inline-title");
        const orbizInlineTitleEl = containerEl.querySelector(".orbiz-inline-title");
        if (inlineTitleEl && !orbizInlineTitleEl) {
            const newEl = containerEl.createDiv({
                cls: "orbiz-inline-title",
            })
            // const newEl = containerEl.createEl("input", {

            //     value: displayName,
            // });
            newEl.textContent = displayName;
            // newEl.setAttr("readonly", true);

            inlineTitleEl.after(newEl);
        } else if (orbizInlineTitleEl instanceof HTMLDivElement) {
            orbizInlineTitleEl.textContent = displayName;
            orbizInlineTitleEl.removeClass("d-none");
        }
    } else {
        containerEl.removeClass("orbiz-view");
        const orbizInlineTitleEl = containerEl.querySelector(".orbiz-inline-title");
        if (orbizInlineTitleEl) {
            orbizInlineTitleEl.addClass("d-none");
        }
    }
}