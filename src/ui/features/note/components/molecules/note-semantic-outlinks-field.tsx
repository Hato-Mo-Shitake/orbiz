import { AnyNote, AnyNoteSemanticOutlinksKey } from "../../../../../domain/note";
import { useNoteSemanticOutlinks } from "../../hooks/reactive/use-note-semantic-outlinks";
import { noteSemanticLinkLabelMap } from "../note.const";
import { NoteListByKindField } from "./note-list-by-kind-field";

type Props = {
    note: AnyNote,
    linkKey: AnyNoteSemanticOutlinksKey,
}

export function NoteSemanticOutlinksField({
    note, linkKey
}: Props) {
    const notes = useNoteSemanticOutlinks(note, linkKey);
    if (notes === undefined || notes.isEmpty()) return null;

    return <NoteListByKindField
        label={noteSemanticLinkLabelMap["outlink"][linkKey]}
        notes={notes}
    />
    // const [includeResolved, setIncludeResolved] = useState(false);
    // const filteredNotes = includeResolved ? originalNotes : originalNotes?.excludeResolved();
    // // const { filteredNotes, openModalAndHandleFilter } = useFilterNotes(originalNotes);

    // if (originalNotes === undefined || originalNotes.isEmpty()) return null;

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