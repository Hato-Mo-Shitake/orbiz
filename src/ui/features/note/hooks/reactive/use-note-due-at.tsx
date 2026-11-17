// import { useEffect, useState } from "react";
// import { AnyNote, AnyNoteDS } from "../../../../../domain/note";
// import { useOnNoteChanged } from "../../../../app-hooks/command/use-note-subscriber";

// export function useNoteDueAt(
//     note: AnyNote
// ) {
//     const onNoteChanged = useOnNoteChanged();
//     const iniDate = AnyNoteDS.hasDueAt(note) ? note.dueAt : undefined;
//     const [DueAt, setDueAt] = useState(iniDate);

//     useEffect(() => {
//         const unsubscribe = onNoteChanged((newNote, oldNote) => {
//             const oldDueAt = oldNote && AnyNoteDS.hasDueAt(oldNote)
//                 ? oldNote.dueAt
//                 : undefined;
//             const newDueAt = newNote && AnyNoteDS.hasDueAt(newNote)
//                 ? newNote.dueAt
//                 : undefined;

//             const isUnchanged = (oldDueAt === newDueAt)
//                 || (oldDueAt && newDueAt && oldDueAt.equals(newDueAt));

//             if (!isUnchanged) {
//                 setDueAt(newDueAt);
//             }
//         });

//         return unsubscribe;
//     }, [note, onNoteChanged]);

//     return DueAt;
// }