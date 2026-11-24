/* eslint-disable no-restricted-imports -- bootstrap内は許可 */

import { Plugin } from "obsidian";
import { UtilsFacades } from "../_shared/utils-facades";
import { IoMap } from "../app/io/io.types";
import { IssueStore } from "../app/stores/issue-store";
import { LogStore } from "../app/stores/log-store";
import { TodayStore } from "../app/stores/today-store";
import { ObsidianDRecordIo } from "../infra/internal/obsidian/impls/d-record-io";

import { ObsidianNoteIo } from "../infra/internal/obsidian/impls/note-io";
import { ObsidianOrbizFileIo } from "../infra/internal/obsidian/impls/orbiz-file-io";
import { ObsidianOrbizSettingStore } from "../infra/internal/obsidian/impls/orbiz-setting-store";

import { OrbizResolver } from "../app/orbiz-resolver.types";
import { OrbizSpace } from "../app/orbiz-space.types";
// import { LatestActiveOrbizFileStore } from "../app/stores/latest-active-orbiz-file-store";
import { DevUtils } from "../__for_dev/dev-utils";
import { ActiveOrbizFileHistoryStore } from "../app/stores/active-orbiz-file-history-store";
import { ModifiedNoteHistoryStore } from "../app/stores/modified-note-history-store";
import { NoteStore } from "../app/stores/note-store";
import { OpenedFileStore } from "../app/stores/opened-file-store";
import { RenamedFileHistoryStore, RenamedFileValidationStore } from "../app/stores/renamed-file-history-store";
import { IndexMap, StoreMap } from "../app/stores/store.types";
import { CommandMap, QueryMap } from "../app/workflows";
import { ObsidianModalService } from "../infra/internal/obsidian/impls/modal-service";
import { ObsidianOrbizResolver } from "../infra/internal/obsidian/impls/orbiz-resolver";
import { ObsidianOrbizSpace } from "../infra/internal/obsidian/impls/orbiz-space";
import { ObsidianOrbizFileCache } from "../infra/internal/obsidian/orbiz-file-cache";
import { initializeNoteIndex } from "./initialize-note-index";

type OrbizResolvedDeps = {
    orbizFileCache: ObsidianOrbizFileCache,
    orbizSpace: OrbizSpace,
    orbizResolver: OrbizResolver,
    storeMap: StoreMap,
    indexMap: IndexMap,
    ioMap: IoMap,
    commandMap: CommandMap,
    queryMap: QueryMap,
}
export async function resolveDependencies(
    plugin: Plugin
): Promise<OrbizResolvedDeps> {
    const now = UtilsFacades.clock.nowDateTime();

    const orbizFileCache = new ObsidianOrbizFileCache();

    /**
     * orbiz-space
     */
    const modalService = new ObsidianModalService(plugin.app);
    const orbizSpace = new ObsidianOrbizSpace(
        plugin.app,
        modalService
    );

    /**
     * stores
     */
    const orbizSettingStore = new ObsidianOrbizSettingStore(
        plugin
    );
    await orbizSettingStore.initialize();

    const issueStore = new IssueStore();
    const logStore = new LogStore();

    // const latestActiveOrbizFileStore = new LatestActiveOrbizFileStore();

    // const noteIndexStore = new NoteIndexStore(
    //     await initializeNoteIndex(
    //         plugin.app,
    //         orbizSettingStore.get().spaceName,
    //         issueStore,
    //     )
    // );
    const spaceName = orbizSettingStore.get().spaceName;
    DevUtils.consoleLog(`space-name: ${spaceName}`);
    const initializedNoteIndex = await initializeNoteIndex(
        plugin.app,
        spaceName,
        issueStore,
    );
    const noteStore = new NoteStore(initializedNoteIndex)

    const modifiedNoteHistoryStore = new ModifiedNoteHistoryStore();
    // const entryModifiedDRecordHistoryStore = new EntryModifiedDRecordHistoryStore();

    const todayStore = new TodayStore(
        now.toPlainDate()
    );

    const renamedFileHistoryStore = new RenamedFileHistoryStore();
    const renamedFileValidationStore = new RenamedFileValidationStore();

    const openedFileStore = new OpenedFileStore();

    // const noteUnsemanticOutlinksStore = new NoteUnsemanticOutlinksStore(
    //     noteIndexStore
    // );
    const activeOrbizFileHistoryStore = new ActiveOrbizFileHistoryStore();

    const storeMap: StoreMap = {
        activeOrbizFileHistoryStore,
        orbizSettingStore,

        noteStore,
        // noteIndexStore,
        // noteUnsemanticOutlinksStore,

        todayStore,

        modifiedNoteHistoryStore,
        // entryModifiedDRecordHistoryStore,

        renamedFileHistoryStore,
        renamedFileValidationStore,

        // latestActiveOrbizFileStore,

        openedFileStore,

        issueStore,
        logStore,
    }

    /**
     * orbiz-resolver
     */
    const orbizResolver = new ObsidianOrbizResolver(
        plugin.app,
        noteStore,
        orbizSettingStore,
        orbizFileCache
    );

    /**
     * io
     */
    const orbizFileIo = new ObsidianOrbizFileIo(plugin.app);
    const noteIo = new ObsidianNoteIo(plugin.app, orbizFileCache, orbizFileIo, noteStore);
    const dRecordIo = new ObsidianDRecordIo(plugin.app, orbizFileIo, orbizFileCache);
    const ioMap = {
        noteIo,
        dRecordIo,
        orbizFileIo
    }

    /**
     * command map
     */
    const commandMap = new CommandMap(
        storeMap,
        ioMap,
        orbizResolver,
    );

    /**
     * query map
     */
    const queryMap = new QueryMap(
        storeMap,
        ioMap,
        orbizResolver
    );

    return {
        orbizFileCache,
        orbizSpace,
        orbizResolver,
        storeMap,
        ioMap,
        commandMap,
        queryMap,
        indexMap: {
            activeOrbizFileHistoryIndex: activeOrbizFileHistoryStore,
            orbizSettingIndex: orbizSettingStore,
            noteIndex: noteStore,
            todayIndex: todayStore,
            modifiedNoteHistoryIndex: modifiedNoteHistoryStore,
            renamedFileHistoryIndex: renamedFileHistoryStore,
            // latestActiveOrbizFileIndex: latestActiveOrbizFileStore,
            openedFileIndex: openedFileStore,
            issueIndex: issueStore,
            logIndex: logStore,
        }
    }
}

/* eslint-enable -- 終了 */