import { App } from "obsidian";
import { Path } from "../../../../_shared/path.vo";
import { AsyncCommit, Frontmatter } from "../../../../_shared/types";
import { equalFrontmatters } from "../../../../_shared/utils";
import { OrbizFileIo } from "../../../../app/io/orbiz-file-io.types";
import { getFile } from "../utils/get";

export class ObsidianOrbizFileIo implements OrbizFileIo {
    constructor(
        private readonly _app: App,
    ) { }

    async rename(oldPath: Path, newPath: Path): Promise<AsyncCommit> {
        const vault = this._app.vault;
        const file = getFile(oldPath.value, vault);

        const newPathDir = newPath.parent;

        return async () => {
            if (newPathDir && !vault.getFolderByPath(newPathDir.value)) {
                await vault.createFolder(newPathDir.value);
            }
            await this._app.fileManager.renameFile(file, newPath.toString());
        }
    }

    async addFrontmatter(
        path: Path,
        fm: Frontmatter
    ): Promise<AsyncCommit> {
        const vault = this._app.vault;
        const file = getFile(path.value, vault);

        return async () => {
            await this._app.fileManager.processFrontMatter(file, currentFm => {
                try {
                    if (!equalFrontmatters(currentFm as Frontmatter, fm)) {
                        Object.assign(currentFm, fm);
                    }
                } catch {
                    Object.assign(currentFm, fm);
                }
            })
        }
    }
}