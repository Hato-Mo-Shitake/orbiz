import { Path } from "../../_shared/path.vo";
import { AsyncCommit, Frontmatter } from "../../_shared/types";
import { OrbizFilePath } from "../orbiz.types";

export type OrbizFileIo = OrbizFileWriter;

export interface OrbizFileWriter {
    rename(oldPath: OrbizFilePath | Path, newPath: Path): Promise<AsyncCommit>;
    addFrontmatter(
        path: Path,
        values: Frontmatter
    ): Promise<AsyncCommit>;
}