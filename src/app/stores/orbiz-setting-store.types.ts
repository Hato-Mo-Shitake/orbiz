import { Path } from "../../_shared/path.vo";
import { Unsubscribe } from "../../_shared/types";

export type OrbizSetting = {
    spaceName: string
}

export type HandleOrbizSettingChanged = (newSetting: OrbizSetting, oldSetting: OrbizSetting) => unknown;
export interface OrbizSettingIndex {
    get(): OrbizSetting;
    getSpaceName(): string;
    getSpaceFolder(): Path;
    onChange(listener: HandleOrbizSettingChanged): Unsubscribe;
}

export interface OrbizSettingStore extends OrbizSettingIndex {
    initialize(): Promise<void>;
    saveSpaceName(spaceName: string): Promise<void>;
}


// export interface OrbizSettingStore extends OrbizSettingStoreReader {
//     initialize(): Promise<void>;
//     saveSpaceName(spaceName: string): Promise<void>;
// }

// export interface OrbizSettingStoreReader {
//     get(): OrbizSetting;
//     subscribe(listener: Listener): Unsubscribe;
// }