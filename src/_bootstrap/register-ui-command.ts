/* eslint-disable no-restricted-imports -- bootstrapでは許可*/

import { Plugin } from "obsidian";
import { DevUtils } from "../__for_dev/dev-utils";
import { OrbizResolver } from "../app/orbiz-resolver.types";
import { OrbizSpace } from "../app/orbiz-space.types";
import { IndexMap, StoreMap } from "../app/stores/store.types";
import { CommandMap, QueryMap } from "../app/workflows";
import { ObsidianOrbizFileCache } from "../infra/internal/obsidian/orbiz-file-cache";
import { renderActiveOrbizFileHistoryModal } from "../ui/modal/active-orbiz-file-history-modal";
import { renderDRecordSearcherModal } from "../ui/modal/d-record-searcher-modal";
import { renderDRecordsAggregatedModal } from "../ui/modal/d-records-aggregated-modal";
import { renderNoteCreatorModal } from "../ui/modal/note-creator-modal";
import { renderNoteMetadataUpdaterModal } from "../ui/modal/note-metadata-updater-modal";
import { renderNoteModifiedHistoryModal } from "../ui/modal/note-modified-history-modal";
import { renderNoteNameUpdaterModal } from "../ui/modal/note-name-updater-modal";
import { renderNoteTrasherModal } from "../ui/modal/note-trasher";
import { renderNoteUpdaterModal } from "../ui/modal/note-updater-modal";

export function registerUiCommand(
    plugin: Plugin,
    orbizSpace: OrbizSpace,
    storeMap: StoreMap,
    commandMap: CommandMap,
    queryMap: QueryMap,
    indexMap: IndexMap,
    orbizResolver: OrbizResolver,
    orbizFileCache: ObsidianOrbizFileCache
) {
    plugin.addCommand({
        id: "open-home",
        name: "Open home",
        callback: async () => {
            await orbizSpace.openSideView("VIEW_TYPE_Orbiz_Home", "left");
        }
    });

    plugin.addCommand({
        id: "open-side-view",
        name: "Open side view",
        callback: async () => {
            await orbizSpace.openSideView("VIEW_TYPE_Latest_Active_OrbizFile_Side", "right");
        }
    });

    plugin.addCommand({
        id: "open-issue-view",
        name: "Open issue view",
        callback: async () => {
            await orbizSpace.openMainView("VIEW_TYPE_Issue");
        }
    });
    plugin.addCommand({
        id: "open-log-view",
        name: "Open log view",
        callback: async () => {
            await orbizSpace.openMainView("VIEW_TYPE_Log");
        }
    });

    plugin.addCommand({
        id: "search-d-record",
        name: "Search d-record",
        callback: () => {
            orbizSpace.modal.open(renderDRecordSearcherModal, {
                orbizSpace,
                commandMap,
                queryMap,
                indexMap,
                orbizResolver
            })
        }
    });

    plugin.addCommand({
        id: "aggregate-d-records",
        name: "Aggregate d-record",
        callback: () => {
            orbizSpace.modal.open(renderDRecordsAggregatedModal, {
                orbizSpace,
                commandMap,
                queryMap,
                indexMap,
                orbizResolver
            })
        }
    });

    plugin.addCommand({
        id: "open-d-records-aggregated-view",
        name: "Open d-records aggregated view",
        callback: async () => {
            await orbizSpace.openMainView("VIEW_TYPE_DRecordsAggregated");
        }
    });

    plugin.addCommand({
        id: "create-note",
        name: "Create note",
        callback: () => {
            orbizSpace.modal.open(renderNoteCreatorModal, {
                orbizSpace,
                queryMap,
                commandMap,
                orbizResolver,
                indexMap
            })
        }
    });

    plugin.addCommand({
        id: "update-note",
        name: "Update note",
        callback: () => {
            orbizSpace.modal.open(renderNoteUpdaterModal, {
                orbizSpace,
                commandMap,
                queryMap,
                orbizResolver,
                indexMap,
            })
        }
    });

    plugin.addCommand({
        id: "update-note-metadata",
        name: "Update note metadata",
        callback: () => {
            orbizSpace.modal.open(renderNoteMetadataUpdaterModal, {
                orbizSpace,
                commandMap,
                queryMap,
                indexMap,
                orbizResolver
            })
        }
    });

    plugin.addCommand({
        id: "update-note-name",
        name: "Update note name",
        callback: () => {
            orbizSpace.modal.open(renderNoteNameUpdaterModal, {
                orbizSpace,
                commandMap,
                queryMap,
                indexMap,
                orbizResolver
            })
        }
    });

    plugin.addCommand({
        id: "trash-note",
        name: "Trash note",
        callback: () => {
            orbizSpace.modal.open(renderNoteTrasherModal, {
                orbizSpace,
                commandMap,
                queryMap,
                indexMap,
                orbizResolver
            })
        }
    });

    plugin.addCommand({
        id: "open-note-modified-history",
        name: "Open note modified history",
        callback: () => {
            orbizSpace.modal.open(renderNoteModifiedHistoryModal, {
                orbizSpace,
                commandMap,
                queryMap,
                indexMap,
                orbizResolver
            })
        }
    });

    plugin.addCommand({
        id: "open-active-file-history",
        name: "Open active file history",
        callback: () => {
            orbizSpace.modal.open(renderActiveOrbizFileHistoryModal, {
                orbizSpace,
                commandMap,
                queryMap,
                indexMap,
                orbizResolver
            })
        }
    });

    DevUtils.registerDevUiCommand({ plugin, storeMap, orbizFileCache });
}

/* eslint-enable no-restricted-imports -- 終了*/