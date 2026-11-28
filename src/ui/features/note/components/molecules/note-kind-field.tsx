// import { AnyNote } from "../../../../../domain/note";
// import { useOpenNoteUpdaterModal } from "../../../../modal/note-updater-modal";
// import { Badge } from "../../../../shared/components/atoms/badge";
// import { useNoteKind } from "../../hooks/reactive/use-note-kind";

// type Props = {
//     note: AnyNote
// }

// export function NoteKindField({ note }: Props) {
//     const kind = useNoteKind(note);
//     const openNoteUpdater = useOpenNoteUpdaterModal();

//     return <Badge
//         label={kind ?? ""}
//         onClick={() => openNoteUpdater({
//             defaultNoteId: note.id
//         })}
//     />
// }