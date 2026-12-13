import { IssueError } from "../../../../_shared/error";
import { Path } from "../../../../_shared/path.vo";
import { AsyncCommit, Commit, Unsubscribe } from "../../../../_shared/types";
import { UtilsFacades } from "../../../../_shared/utils-facades";
import { AnyNote, AnyNoteDS, NewAnyNoteParams, NoteIdList, NoteName } from "../../../../domain/note";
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
import { getNotes } from "../sub-query/get-notes";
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

type HandleNoteCreated = (note: AnyNote) => unknown;
export class CreateNote {
    private _listeners: Set<HandleNoteCreated> = new Set();
    private _isProcessing = false;
    constructor(
        private _deps: Deps
    ) { }

    async exec(noteParams: NewAnyNoteParams, commandContext = "") {
        return await this._exec({ noteParams }, commandContext);
    }
    async execAdaptFile({ noteParams, basedFilePath }: {
        noteParams: NewAnyNoteParams,
        basedFilePath?: Path
    }) {
        return await this._exec({ noteParams, basedFilePath }, "adaptFileToNote");
    }

    private async _exec({ noteParams, basedFilePath }: {
        noteParams: NewAnyNoteParams,
        basedFilePath?: Path
    }, commandContext = ""): Promise<AnyNote> {
        const { saveDRecord, noteIo, dRecordIo, noteStore, orbizResolver, orbizSettingIndex, renamedFileValidationStore, issueStore, logStore } = this._deps;

        const callback = async () => {
            if (this._isProcessing) {
                throw new IssueError({
                    title: "CommandError: CreateNote",
                    layer: "app",
                    location: "UpdateNote._exec()",
                    message: "OtherCommand(CreateNote) is processing."
                });
            }

            this._isProcessing = true;

            const commitStack: (Commit | AsyncCommit)[] = [];

            const now = UtilsFacades.clock.nowDateTime();
            const note = AnyNoteDS.createAnyNote(noteParams, now, orbizSettingIndex.getSpaceName());

            AnyNoteDS.validateCreatedNote({
                existsName: (name: NoteName) => noteStore.findIdByName(name.value) !== undefined,
                getNotes: (ids: NoteIdList) => getNotes(orbizResolver, noteStore)(ids),
            })(note);
            // validateNoteNameDuplicated(noteStore)(note);
            // validateNoteSemanticLinks(orbizResolver, noteStore)(note);

            if (basedFilePath) {
                commitStack.push(() => {
                    renamedFileValidationStore.addValidRenamed({
                        oldPath: basedFilePath.value,
                        newPath: note.path.value,
                    });
                })
                const adapted = await noteIo.adapt(basedFilePath, note);
                commitStack.push(adapted);
            } else {
                const { oldNote, commit } = await noteIo.save(note);
                if (oldNote) {
                    throw new IssueError({
                        title: "Already note to create exists",
                        location: "Command: CreateNote",
                        layer: "app",
                        message: `Already note to create exists, path: ${oldNote.path.value}`
                    });
                }
                commitStack.push(commit);
            }

            // ここ、うまくdRecordsに紐付けできていない？？？エラーも出てない。
            // createでは上手くいってるけど。updateがうまくいってない？
            const assigned = await assignNoteToDRecords({
                saveDRecord,
                dRecordIo,
                orbizSettingIndex
            })({ newNote: note });
            commitStack.push(assigned);

            commitStack.push(noteStore.createCommitToCreateNote(
                note,
            ));

            commitStack.push(async () => {
                await sleep(10);
                this._notify(note);
            })

            return {
                value: note,
                commitStack,
            }
        }

        const commandName = commandContext ? "CreateNote" : `CreateNote(${commandContext})`
        return handleCommand({
            callback,
            finishProcess: () => { this._isProcessing = false },
            issueStore,
            logStore,
            commandName,
            commandSrc: `note: ${noteParams.name.value}（${noteParams.kind}）`,
        });
    }

    subscribe(l: HandleNoteCreated): Unsubscribe {
        this._listeners.add(l);
        return () => {
            this._listeners.delete(l);
        }
    }

    private _notify(note: AnyNote) {
        this._listeners.forEach(l => l(note));
    }
}