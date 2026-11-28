import { App, FrontMatterCache } from "obsidian";
import { ORBIZ } from "../../../../_shared/const";
import { IssueError } from "../../../../_shared/error";
import { Path } from "../../../../_shared/path.vo";
import { AsyncCommit, Commit } from "../../../../_shared/types";
import { UtilsFacades } from "../../../../_shared/utils-facades";
import { NoteIo } from "../../../../app/io/note-io.types";
import { OrbizFileIo } from "../../../../app/io/orbiz-file-io.types";
import { NoteIndex } from "../../../../app/stores/note-store.types";
import { AnyNote, AnyNoteDS, NotePath } from "../../../../domain/note";
import { ObsidianOrbizFileCache } from "../orbiz-file-cache";
import { createFile } from "../utils/command-utils";
import { constructNoteByFm } from "../utils/construct-note-by-fm";
import { stringifyFrontmatter } from "../utils/stringify";

export class ObsidianNoteIo implements NoteIo {
    constructor(
        private readonly _app: App,
        private readonly _orbizFileCache: ObsidianOrbizFileCache,
        private readonly _orbizFileIo: OrbizFileIo,
        private readonly _noteIndex: NoteIndex,
    ) {
    }

    async get(path: NotePath): Promise<AnyNote | undefined> {
        const file = this._app.vault.getFileByPath(path.value);

        if (file?.extension !== "md") return undefined;

        const fm = this._app.metadataCache.getFileCache(file)?.frontmatter;
        if (!fm) return undefined;
        return constructNoteByFm(path, fm);
    }

    async save(note: AnyNote): Promise<{ oldNote?: AnyNote; commit: AsyncCommit; }> {
        const commitStack: (Commit | AsyncCommit)[] = [];

        const originalPath = this._noteIndex.findPath(note.id.value);
        const oldNote = originalPath ? await this.get(
            NotePath.from(originalPath)
        ) : undefined;

        const isPathChanged = oldNote && !note.path.equals(oldNote.path);

        commitStack.push(() => {
            if (isPathChanged) {
                this._orbizFileCache.setNote(note.path, {
                    note,
                    oldPath: oldNote.path.value,
                });
                this._orbizFileCache.setNote(oldNote.path, {
                    note,
                    newPath: note.path.value,
                });
            } else {
                this._orbizFileCache.setNote(note.path, { note });
            }
        });

        if (oldNote) {
            if (isPathChanged) {
                const rename = await this._orbizFileIo.rename(oldNote.path.toPath(), note.path.toPath());
                commitStack.push(async () => {
                    await rename();
                });
            }
            const newFm = this._getFrontmatterOfNote(note);
            const addFm = await this._orbizFileIo.addFrontmatter(oldNote.path.toPath(), newFm);

            commitStack.push(async () => {
                await addFm();
            });
        } else {
            const fm = this._getFrontmatterOfNote(note);
            const content = stringifyFrontmatter(fm);
            commitStack.push(async () => {
                await createFile(note.path.toPath(), content, this._app.vault);
            });
        }

        const commit = async () => {
            for (const c of commitStack) {
                await c();
            }
        }

        return {
            commit,
            oldNote,
        }
    }

    async adapt(path: Path, note: AnyNote): Promise<AsyncCommit> {
        const commitStack: (Commit | AsyncCommit)[] = [];

        const oldNotePath = NotePath.tryFrom(path);
        if (oldNotePath) {
            throw new IssueError({
                title: "Already this is note",
                message: `already this is note, path: ${path.value}`,
                layer: "infra",
                location: "ObsidianNoteIo"
            });
        }

        commitStack.push(() => {
            this._orbizFileCache.setNote(note.path, { note });
        });

        const newFm = this._getFrontmatterOfNote(note);
        const addFrontmatter = await this._orbizFileIo.addFrontmatter(
            path,
            // note.path.toPath(), 
            newFm
        );
        commitStack.push(async () => {
            await addFrontmatter();
        });

        const rename = await this._orbizFileIo.rename(path, note.path.toPath());
        commitStack.push(async () => {
            await rename();
        });

        const commit = async () => {
            for (const c of commitStack) {
                await c();
            }
        }

        return commit;
    }

    async trash(note: AnyNote): Promise<{
        path: Path,
        commit: AsyncCommit,
    }> {
        const newTrashPath = Path.fromStringArray([
            ORBIZ,
            note.path.spaceName,
            "trashed-notes",
            UtilsFacades.clock.nowDateTime().toString("yyyy"),
            note.name.value + ".md"
        ]);
        const rename = await this._orbizFileIo.rename(note.path, newTrashPath);
        return {
            path: newTrashPath,
            commit: async () => {
                await rename();
                this._orbizFileCache.deleteNote(note.id.value);
            }
        }
    }

    private _getFrontmatterOfNote(note: AnyNote): FrontMatterCache {
        const primitiveEntry = AnyNoteDS.toAllAnyEntryDto(note.getEntry()) as FrontMatterCache;
        delete primitiveEntry.path;
        return primitiveEntry;
    }
}