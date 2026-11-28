
import { IssueError } from "../../../../_shared/error";
import { Path } from "../../../../_shared/path.vo";
import { AsyncCommit, Commit, Unsubscribe } from "../../../../_shared/types";
import { UtilsFacades } from "../../../../_shared/utils-facades";
import { AnyNote, AnyNoteDS, anyNoteSemanticOutlinksKeys, NoteId } from "../../../../domain/note";
import { DRecordIo } from "../../../io/d-record-io.types";
import { NoteIo } from "../../../io/note-io.types";
import { OrbizResolver } from "../../../orbiz-resolver.types";
import { IssueStore } from "../../../stores/issue-store";
import { LogStore } from "../../../stores/log-store";
import { NoteStore } from "../../../stores/note-store";
import { OrbizSettingIndex } from "../../../stores/orbiz-setting-store.types";
import { RenamedFileValidationStore } from "../../../stores/renamed-file-history-store";
import { assignNoteToDRecords } from "../sub-command/assign-note-to-d-records";
import { handleCommand } from "../sub-command/handle-command";
import { readNote } from "../sub-query/read-note";
import { SaveDRecord } from "./save-d-record";
import { UpdateNote } from "./update-note";

type Deps = {
    saveDRecord: SaveDRecord,
    updateNote: UpdateNote,
    noteIo: NoteIo,
    dRecordIo: DRecordIo,
    noteStore: NoteStore,
    renamedFileValidationStore: RenamedFileValidationStore,
    orbizResolver: OrbizResolver,
    issueStore: IssueStore,
    logStore: LogStore,
    orbizSettingIndex: OrbizSettingIndex,
}



type HandleNoteTrashed = (note: AnyNote) => unknown;
export class TrashNote {
    private _listeners: Set<HandleNoteTrashed> = new Set();
    private _isProcessing = false;
    constructor(
        private _deps: Deps
    ) { }

    async exec(id: NoteId): Promise<Path> {
        const { saveDRecord, updateNote, noteIo, dRecordIo, noteStore, orbizResolver, orbizSettingIndex, renamedFileValidationStore, issueStore, logStore } = this._deps;

        const callback = async () => {
            if (this._isProcessing) {
                throw new IssueError({
                    title: "CommandError: TrashNote",
                    layer: "app",
                    location: "UpdateNote.exec()",
                    message: "OtherCommand(TrashNote) is processing."
                });
            }

            this._isProcessing = true;

            const commitStack: (Commit | AsyncCommit)[] = [];
            const getNote = readNote(noteIo, noteStore);

            /**
             * trashディレクトリに移動
             */
            const trashedNote = await getNote(id);
            const trash = await noteIo.trash(trashedNote);
            commitStack.push(async () => {
                renamedFileValidationStore.addValidRenamed({
                    oldPath: trashedNote.path.value,
                    newPath: trash.path.value,
                });
                await trash.commit();
            });

            /**
             * 関連d-record更新
             */
            const assign = await assignNoteToDRecords({
                saveDRecord,
                dRecordIo,
                orbizSettingIndex
            })({ oldNote: trashedNote });
            commitStack.push(assign);

            /**
             * 関連inlink-notes更新
             */
            const now = UtilsFacades.clock.nowDateTime();
            const inlinks = noteStore.getInlinks(id.value);
            const noteMap: Map<string, AnyNote> = new Map();
            for (const linkKey of anyNoteSemanticOutlinksKeys) {
                const inlinkIds = inlinks[linkKey];
                if (!inlinkIds) continue;
                for (const id of inlinkIds) {
                    // TODO: これ、後で同期（？）処理にできるならそうする。
                    const note = await getNote(id);
                    noteMap.set(id.value, note);
                }
            }
            for (const note of noteMap.values()) {
                const newNote = AnyNoteDS
                    .removeSemanticOutlinks(trashedNote.id, note)
                    .entryVersionUp(now);
                const update = await updateNote.createCommit(
                    newNote,
                    "when trash note"
                );

                const updateIndex = noteStore.createCommitToUpdateNote(
                    newNote,
                    // orbizResolver.getNoteUnsemanticOutlinks(note.id),
                    note,
                    orbizResolver.getNoteOutlinks(newNote.id)
                );
                commitStack.push(async () => {
                    await update.commit();
                    updateIndex();
                });
            }

            /**
             * index削除
             */
            commitStack.push(
                noteStore.createCommitTrashNote(trashedNote)
            );

            commitStack.push(async () => {
                await sleep(10);
                this._notify(trashedNote)
            });

            return {
                value: trash.path,
                commitStack,
            }
        }

        return handleCommand({
            callback,
            finishProcess: () => { this._isProcessing = false },
            issueStore,
            logStore,
            commandName: "TrashNote",
            commandSrc: `note id: ${id.value}`
        });
    }

    subscribe(l: HandleNoteTrashed): Unsubscribe {
        this._listeners.add(l);
        return () => {
            this._listeners.delete(l);
        }
    }

    protected _notify(note: AnyNote) {
        this._listeners.forEach(l => l(note));
    }
}