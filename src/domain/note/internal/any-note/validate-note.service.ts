import { IssueError } from "../../../../_shared/error";
import { joinLines } from "../../../../_shared/utils";
import { NoteIdList } from "../note-id-list.vo";
import { NoteName } from "../note-name.vo";
import { NotePath } from "../note-path.vo";
import { anyNoteSemanticOutlinksKeys } from "./any-note.const";
import { AnyNote, AnyNoteSemanticOutlinksKey } from "./any-note.types";
import { extractNoteSemanticOutlinks } from "./extract-note-field.service";

type ExistsName = (name: NoteName) => boolean;
type GetNotes = (noteIds: NoteIdList) => AnyNote[];
export function validateCreatedNote({
    existsName,
    getNotes
}: {
    existsName: ExistsName
    getNotes: GetNotes
}) {
    return (note: AnyNote) => {
        validateNoteNameDuplicated(existsName)(note);
        validateNoteSemanticLinks(getNotes)(note);
    }
}

export function validateUpdatedNote({
    existsName,
    getNotes
}: {
    existsName: ExistsName,
    getNotes: GetNotes
}) {
    return (newNote: AnyNote, oldNote: AnyNote) => {
        if (!newNote.name.equals(oldNote.name)) {
            validateNoteNameDuplicated(existsName)(newNote);
        }
        validateNoteSemanticLinks(getNotes)(newNote);
    }
}

function validateNoteNameDuplicated(existsName: ExistsName) {
    return (note: AnyNote) => {
        if (existsName(note.name)) {
            throw new IssueError({
                title: "Domain Error: NoteNameDuplicated",
                layer: "domain",
                location: "validate-note",
                message: `already exists note name, name: ${note.name.value}`,
            });
        }
    }
}

function validateNoteSemanticLinks(getNotes: GetNotes) {
    return (note: AnyNote) => {
        const validate = (
            targetNote: AnyNote,
            rootNote: AnyNote,
            linkKey: AnyNoteSemanticOutlinksKey,
            route: ReadonlyMap<string, NotePath | undefined> // <outlinkNoteId, rootNotePath|undefined>
        ) => {
            if (route.has(targetNote.id.value)) {
                const alreadyLinkNotePath = route.get(targetNote.id.value);

                throw new IssueError({
                    title: "Domain Error: note circular semantic link",
                    layer: "domain",
                    location: "validate note: validateSemanticLinks()",
                    message: joinLines([
                        "circular semantic outlink detected.",
                        `link key: ${linkKey}.`,
                        `"${rootNote.name.value}(${rootNote.kind})" link to "${targetNote.name.value}(${targetNote.kind}".`,
                        alreadyLinkNotePath
                            ? `Already "${alreadyLinkNotePath.name.value}(${alreadyLinkNotePath.kind})" link to this.`
                            : `${targetNote.name.value} is root.`,
                    ])
                });
            }

            const outlinks = extractNoteSemanticOutlinks(targetNote, linkKey);
            if (outlinks !== undefined && outlinks.isNotEmpty()) {
                const outlinkNotes = getNotes(outlinks)
                const nextRoute = new Map(route);
                nextRoute.set(targetNote.id.value, rootNote.path);
                for (const outlinkNote of outlinkNotes) {
                    validate(outlinkNote, targetNote, linkKey, nextRoute);
                }
            }
        }

        for (const linkKey of anyNoteSemanticOutlinksKeys) {
            const outlinks = extractNoteSemanticOutlinks(note, linkKey);
            if (outlinks === undefined || outlinks.isEmpty()) continue;

            // NOTE: creatorsを持てるのはknowledgeのみ。保険としての処理。
            if (linkKey === "creators" && note.kind !== "knowledge") {
                throw new IssueError({
                    title: "Domain Error: invalid note link",
                    layer: "domain",
                    location: "validate note: validateSemanticLinks()",
                    message: `note expect knowledge has creators link, id: ${note.id.value}, kind: ${note.kind}`
                });
            }
            const outlinkNotes = getNotes(outlinks);
            const route = new Map<string, NotePath | undefined>();
            route.set(note.id.value, undefined);
            for (const outlinkNote of outlinkNotes) {
                // NOTE: creatorsに指定できるのは、knowledgeのみ。
                if (linkKey === "creators" && note.kind !== "knowledge") {
                    throw new IssueError({
                        title: "Domain Error: invalid note link",
                        layer: "domain",
                        location: "validate note: validateSemanticLinks()",
                        message: `note expect knowledge has creator kind, id: ${note.id.value}, kind: ${note.kind}`
                    });
                }
                validate(outlinkNote, note, linkKey, route);
            }
        }
    }
}