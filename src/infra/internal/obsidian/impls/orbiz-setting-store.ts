import { Plugin } from "obsidian";
import { ORBIZ, orbizSettingDefault } from "../../../../_shared/const";
import { IssueError } from "../../../../_shared/error";
import { Path } from "../../../../_shared/path.vo";
import { Unsubscribe } from "../../../../_shared/types";
import { HandleOrbizSettingChanged, OrbizSetting, OrbizSettingStore } from "../../../../app/stores/orbiz-setting-store.types";

export class ObsidianOrbizSettingStore implements OrbizSettingStore {
    private _setting: OrbizSetting | undefined;
    private readonly _listeners: Set<HandleOrbizSettingChanged> = new Set();

    private _spaceFolder: Path | undefined;

    $_ini = false;
    constructor(
        // private readonly _app: App
        private readonly _plugin: Plugin
    ) {
    }

    get(): OrbizSetting {
        if (!this.$_ini) throw new Error("Uninitialized ObsidianOrbizSettingStore");
        if (!this._setting) {
            throw new IssueError({
                title: "ObsidianOrbizSettingStore Error",
                layer: "app",
                location: "OrbizSettingStore.get()",
                message: "this._setting is undefined."
            });
        }

        return this._setting;
    }
    getSpaceName(): string {
        return this.get().spaceName;
    }
    getSpaceFolder(): Path {
        if (!this._spaceFolder) {
            this._spaceFolder = Path.fromStringArray([
                ORBIZ,
                this.getSpaceName(),
            ]);
        }
        return this._spaceFolder;
    }

    async initialize(): Promise<void> {
        await this._load();
        this.$_ini = true;
    }

    private async _load(): Promise<void> {
        const data = await this._plugin.loadData() as unknown;
        this._setting = Object.assign({}, orbizSettingDefault,
            data
        );
        this._spaceFolder = Path.fromStringArray([
            ORBIZ,
            this._setting.spaceName,
        ]);
    }

    async saveSpaceName(spaceName: string): Promise<void> {
        const setting = this.get();
        const newSetting = {
            ...setting,
            spaceName,
        };

        await this._plugin.saveData(newSetting);

        await this._load();
        this._notify(newSetting, setting);
    }

    onChange(listener: HandleOrbizSettingChanged): Unsubscribe {
        this._listeners.add(listener);
        return () => this._listeners.delete(listener);
    }

    private _notify(newSetting: OrbizSetting, oldSetting: OrbizSetting) {
        this._listeners.forEach(l => l(newSetting, oldSetting));
    }
}