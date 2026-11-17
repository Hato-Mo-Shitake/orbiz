
import { IssueError } from "../../../../_shared/error";
import { AsyncCommit, Commit, Unsubscribe } from "../../../../_shared/types";
import { UtilsFacades } from "../../../../_shared/utils-facades";
import { AnyNote, AnyNoteDS, AnyNoteSemanticOutlinksKey, anyNoteSemanticOutlinksKeys, AnyNoteSemanticOutlinksRecord, NoteId, NoteIdList, NotePath } from "../../../../domain/note";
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
import { readNote } from "../sub-query/read-note";
import { validateNoteNameDuplicated, validateNoteSemanticLinks } from "../sub-query/validate-note";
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
            const addIds = (() => {
                const ids = addSemanticOutlinks[key];
                if (ids instanceof NoteIdList) return ids;
                if (ids === undefined) return ids;
                return NoteIdList.fromNoteIdArray([ids]);
            })();

            if (addIds?.isNotEmpty()) {
                const currentIds = AnyNoteDS.extractNoteSemanticOutlinks(note, key);
                newOutlinks[key] = currentIds ? currentIds.add(addIds) : addIds;
            }
        }
        const now = UtilsFacades.clock.nowDateTime();
        const newNote = AnyNoteDS.updateAnyNote(note, now, {
            newMetadata: newOutlinks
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

    private _handle(newNote: AnyNote) {
        const { saveDRecord, noteIo, dRecordIo, noteStore, orbizResolver, orbizSettingIndex, renamedFileValidationStore } = this._deps;

        return async () => {
            const commitStack: (Commit | AsyncCommit)[] = [];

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

            validateNoteNameDuplicated(noteStore)(newNote);
            validateNoteSemanticLinks(orbizResolver, noteStore)(newNote);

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
            commitStack.push(commit);

            const assign = await assignNoteToDRecords({
                saveDRecord,
                dRecordIo,
                orbizSettingIndex
            })({ newNote, oldNote: originalNote });
            commitStack.push(assign);

            commitStack.push(noteStore.createCommitToUpdateNote(
                newNote,
                originalNote,
                orbizResolver.getNoteOutlinks(newNote.id)
            ));

            commitStack.push(() => {
                this._notify(newNote, originalNote);
            })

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