import { AnyNoteSemanticOutlinksKey, NoteId } from "../../../../../domain/note";
import { useNoteSemanticInlinks } from "../../hooks/reactive/use-note-semantic-inlinks";
import { noteSemanticLinkLabelMap } from "../note.const";
import { NoteListByKindField } from "./note-list-by-kind-field";

type Props = {
    noteId: NoteId,
    linkKey: AnyNoteSemanticOutlinksKey,
}

export function NoteSemanticInlinksField({
    noteId, linkKey
}: Props) {
    const notes = useNoteSemanticInlinks(noteId, linkKey);
    if (notes === undefined || notes.isEmpty()) return null;

    return <NoteListByKindField
        label={noteSemanticLinkLabelMap["inlink"][linkKey]}
        notes={notes}
    />


    // return <Field label={<HStack>
    //     {linkKey}
    //     {/* <Button onClick={openModalAndHandleFilter}>filter</Button> */}
    //     <Toggle label="[resolved]" checked={includeResolved} onChange={setIncludeResolved} />
    // </HStack>
    // }>{
    //         filteredNotes && <List
    //             list={filteredNotes.value}
    //             renderNode={note => <FileLink
    //                 label={note.name.value}
    //                 path={note.path.value}
    //             />}
    //         />
    //     }
    // </Field>
}