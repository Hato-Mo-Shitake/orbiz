// import { IssueError } from "../../../../_shared/error";
// import { joinLines } from "../../../../_shared/utils";
// import { AnyNote, AnyNoteDS, AnyNoteSemanticOutlinksKey, anyNoteSemanticOutlinksKeys, NotePath } from "../../../../domain/note";
// import { OrbizResolver } from "../../../orbiz-resolver.types";
// import { NoteIdIndex, NoteIndex } from "../../../stores/note-store.types";
// import { getNotes } from "./get-notes";

// export const validateNoteNameDuplicated = (noteIndex: NoteIndex) => {
//     return (note: AnyNote) => {
//         const existingNoteIdAsSameName = noteIndex.findIdByName(note.name.value);
//         if (existingNoteIdAsSameName !== undefined) {
//             throw new IssueError({
//                 title: "SubQuery Error: validateNoteNameDuplicated",
//                 layer: "app",
//                 location: "validateNoteNameDuplicated()",
//                 message: `already exists note name, name: ${note.name.value}, id: ${existingNoteIdAsSameName}`,
//             });
//         }
//     }
// }

// export const validateNoteSemanticLinks = (resolver: OrbizResolver, noteIdIndex: NoteIdIndex) => {
//     return (note: AnyNote) => {
//         for (const linkKey of anyNoteSemanticOutlinksKeys) {
//             const outlinks = AnyNoteDS.extractNoteSemanticOutlinks(note, linkKey);
//             if (outlinks === undefined) continue;
//             // NOTE: creatorsを持てるのはknowledgeのみ。保険としての処理。
//             if (linkKey === "creators" && note.kind !== "knowledge") {
//                 throw new IssueError({

//                 });
//             }

//             const outlinkNotes = getNotes(resolver, noteIdIndex)(outlinks);
//             const route = new Map<string, NotePath | undefined>();
//             route.set(note.id.value, undefined);
//             for (const note of outlinkNotes) {
//                 // TODO: ここら辺のノートに関する規則は、Domain層に移して純粋なサービスにしたい。
//                 //  outlinks: AnyNotesを引数で渡すようにして。いや、getOutlinkNotes: (id) => note[]|undefined みたいなコールバック渡すしか方法ないかな？
//                 // NOTE: creatorsに指定できるのは、knowledgeのみ。
//                 if (linkKey === "creators" && note.kind !== "knowledge") {
//                     throw new IssueError({

//                     });
//                 }
//                 validateSemanticLinks(note, note, linkKey, route, resolver, noteIdIndex);
//             }

//         }
//     }
// }

// function validateSemanticLinks(
//     targetNote: AnyNote,
//     rootNote: AnyNote,
//     linkKey: AnyNoteSemanticOutlinksKey,
//     route: ReadonlyMap<string, NotePath | undefined>, // <outlinkNoteId, rootNotePath|undefined>
//     resolver: OrbizResolver,
//     noteIdIndex: NoteIdIndex,
// ) {
//     if (route.has(targetNote.id.value)) {
//         const alreadyLinkNotePath = route.get(targetNote.id.value);

//         throw new IssueError({
//             title: "SubQuery Error: validateSemanticLinks",
//             layer: "app",
//             location: "validateSemanticLinks()",
//             message: joinLines([
//                 "circular semantic outlink detected.",
//                 `link key: ${linkKey}.`,
//                 `"${rootNote.name.value}(${rootNote.kind})" link to "${targetNote.name.value}(${targetNote.kind}".`,
//                 alreadyLinkNotePath
//                     ? `Already "${alreadyLinkNotePath.name.value}(${alreadyLinkNotePath.kind})" link to this.`
//                     : `${targetNote.name.value} is root.`,
//             ])
//         });
//     }

//     const outlinks = AnyNoteDS.extractNoteSemanticOutlinks(targetNote, linkKey);
//     if (outlinks !== undefined && outlinks.isNotEmpty()) {
//         const outlinkNotes = getNotes(resolver, noteIdIndex)(outlinks);
//         const nextRoute = new Map(route);
//         nextRoute.set(targetNote.id.value, rootNote.path);
//         for (const outlinkNote of outlinkNotes) {
//             validateSemanticLinks(outlinkNote, targetNote, linkKey, nextRoute, resolver, noteIdIndex);
//         }
//     }

//     return;
// }