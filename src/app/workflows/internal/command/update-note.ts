
import { IssueError } from "../../../../_shared/error";
import { AsyncCommit, Commit, Unsubscribe } from "../../../../_shared/types";
import { UtilsFacades } from "../../../../_shared/utils-facades";
import { AnyNote, AnyNoteDS, AnyNoteSemanticOutlinksKey, anyNoteSemanticOutlinksKeys, AnyNoteSemanticOutlinksRecord, NoteId, NoteIdList, NoteName, NotePath } from "../../../../domain/note";
import { DRecordIo } from "../../../io/d-record-io.types";
import { NoteIo } from "../../../io/note-io.types";
import { OrbizResolver } from "../../../orbiz-resolver.types";
import { IssueStore } from "../../../stores/issue-store";
import { LogStore } from "../../../stores/log-store";
import { NoteStore } from "../../../stores/note-store";
import { OrbizSettingIndex } from "../../../stores/orbiz-setting-store.types";
import { RenamedFileValidationStore } from "../../../stores/renamed-file-history-store";
import { assignNoteToDRecords } from "../sub-command/assign-note-to-d-records";
import { createCommandCommit } from "../sub-command/handle-command";
import { getNotes } from "../sub-query/get-notes";
import { readNote } from "../sub-query/read-note";
import { SaveDRecord } from "./save-d-record";

type Deps = {
    saveDRecord: SaveDRecord,
    noteIo: NoteIo,
    dRecordIo: DRecordIo,
    noteStore: NoteStore,
    renamedFileValidationStore: RenamedFileValidationStore,
    orbizResolver: OrbizResolver,
    issueStore: IssueStore,
    logStore: LogStore,
    orbizSettingIndex: OrbizSettingIndex,
}

type HandleNoteUpdated = (newNote: AnyNote, oldNote: AnyNote) => unknown;
export class UpdateNote {
    private _listeners: Set<HandleNoteUpdated> = new Set();
    private _isProcessing = false;
    constructor(
        private _deps: Deps
    ) { }

    async createCommit(newNote: AnyNote, commandContext = ""): Promise<{
        value: AnyNote,
        commit: AsyncCommit
    }> {
        const { issueStore, logStore } = this._deps;
        const callback = this._handle(newNote);

        const cmdCxt = commandContext ? `(${commandContext})` : "";
        const result = createCommandCommit({
            callback,
            finishProcess: () => { this._isProcessing = false },
            issueStore,
            logStore,
            commandName: `UpdateNote${cmdCxt}`,
            commandSrc: `note id: ${newNote.id.value}, new name: ${newNote.name.value}`
        });

        return result;
    }

    async execAddSemanticOutlinks({ noteId, addSemanticOutlinks }: {
        noteId: NoteId,
        addSemanticOutlinks: Partial<Record<AnyNoteSemanticOutlinksKey, NoteIdList | NoteId>>
    }) {
        const { noteIo, noteStore } = this._deps;

        const note = await readNote(noteIo, noteStore)(noteId);
        const newOutlinks: Partial<AnyNoteSemanticOutlinksRecord> = {}

        for (const key of anyNoteSemanticOutlinksKeys) {
            const addIds = addSemanticOutlinks[key];
            if (addIds === undefined) continue;

            const currentIds = AnyNoteDS.extractNoteSemanticOutlinks(note, key);
            if (addIds instanceof NoteId) {
                newOutlinks[key] = currentIds ? currentIds.add(addIds) : NoteIdList.fromNoteIdArray([addIds]);
            } else if (addIds.isNotEmpty()) {
                newOutlinks[key] = currentIds ? currentIds.add(addIds) : addIds;
            }
        }

        const newNote = AnyNoteDS.updateAnyNote(note, {
            newMetadata: {
                ...newOutlinks
            }
        })

        return await this.exec(newNote, "addSemanticOutlinks");
    }

    async exec(newNote: AnyNote, commandContext = ""): Promise<AnyNote> {
        const { value, commit } = await this.createCommit(newNote, commandContext);
        await commit();
        return value;
    }

    subscribe(l: HandleNoteUpdated): Unsubscribe {
        this._listeners.add(l);
        return () => {
            this._listeners.delete(l);
        }
    }

    private _handle(note: AnyNote) {
        const { saveDRecord, noteIo, dRecordIo, noteStore, orbizResolver, orbizSettingIndex, renamedFileValidationStore } = this._deps;

        return async () => {
            if (this._isProcessing) {
                throw new IssueError({
                    title: "CommandError: UpdateNote",
                    layer: "app",
                    location: "UpdateNote._handle()",
                    message: "OtherCommand(UpdateNote) is processing."
                });
            }

            this._isProcessing = true;
            const commitStack: (Commit | AsyncCommit)[] = [];

            const newNote = note.entryVersionUp(UtilsFacades.clock.nowDateTime());

            const path = noteStore.getPath(newNote.id.value);
            const originalNote = await noteIo.get(NotePath.from(path));
            if (!originalNote) {
                throw new IssueError({
                    severity: "fatal",
                    title: "CommandError: UpdateNote",
                    location: "UpdateNote",
                    layer: "app",
                    message: `Not found not, path: ${path}`
                });
            }
            AnyNoteDS.validateUpdatedNote({
                existsName: (name: NoteName) => noteStore.findIdByName(name.value) !== undefined,
                getNotes: (ids: NoteIdList) => getNotes(orbizResolver, noteStore)(ids),
            })
            // if (!newNote.name.equals(originalNote.name)) {
            //     validateNoteNameDuplicated(noteStore)(newNote);
            // }
            // validateNoteSemanticLinks(orbizResolver, noteStore)(newNote);

            if (!newNote.path.equals(originalNote.path)) {
                commitStack.push(() => {
                    renamedFileValidationStore.addValidRenamed({
                        oldPath: originalNote.path.value,
                        newPath: newNote.path.value
                    });
                })
            }

            const { oldNote, commit } = await noteIo.save(newNote);
            if (!oldNote) {
                throw new IssueError({
                    title: "Not found note",
                    location: "Command: UpdateNote",
                    layer: "app",
                    message: `not found note to update, path: ${originalNote.path.value}`
                });
            }

            const assign = await assignNoteToDRecords({
                saveDRecord,
                dRecordIo,
                orbizSettingIndex
            })({ newNote, oldNote });

            // NOTE: entry-versionの整合性チェックはこの中でやってるけど、このcommandの中でやるのもあり。（d-record commandと揃えるために。）
            commitStack.push(noteStore.createCommitToUpdateNote(
                newNote,
                oldNote,
                orbizResolver.getNoteOutlinks(newNote.id)
            ));

            // store更新より先にobsidianAPIのmetadata-changedイベントが発火する可能性があるので、Store更新の後に書き換えを行う。
            commitStack.push(commit);
            commitStack.push(assign);

            commitStack.push(async () => {
                // NOTE: obsidianAPI側のキャッシュと競合する可能性があるので、イベント通知前に10ms待機
                await sleep(10);
                this._notify(newNote, oldNote);
            });

            return {
                value: newNote,
                commitStack,
            }
        }
    }

    private _notify(newNote: AnyNote, oldNote: AnyNote) {
        this._listeners.forEach(l => l(newNote, oldNote));
    }
}