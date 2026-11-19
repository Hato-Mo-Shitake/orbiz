// import { AllAnyNoteMetadata, AnyNote, AnyNoteDS, noteDatesKeysMap, NoteKind } from "../../../../../domain/note";
// import { Divider } from "../../../../shared/components/atoms/divider";
// import { Pill } from "../../../../shared/components/atoms/pill";
// import { HStack } from "../../../../shared/components/atoms/stack";
// import { Text } from "../../../../shared/components/atoms/text";
// import { Field } from "../../../../shared/components/molecules/field";
// import { useGetNoteIdsByName } from "../../hooks/query/use-get-note-id-by-name";
// import { useExtractNoteSemanticDateRecord, useExtractNoteSemanticOutlinkNamesRecord } from "../../hooks/use-extract-from-note";
// import { NotePrioritySelect } from "../molecules/note-priority-select";
// import { NoteSemanticDatesInput } from "../molecules/note-semantic-dates-input";
// import { NoteTagMultiSelect } from "../molecules/note-tag-multi-select";
// import { NoteWightSelect } from "../molecules/note-weight-select";
// import { NoteSemanticOutlinksSelect } from "./note-semantic-outlinks-input";


// function getLabelWithChanged(label: string, changed: boolean) {
//     return <HStack>
//         <Text weight="bold" size="lg">{label}</Text>
//         {changed && <Pill label="changed" variant="accent" />}
//     </HStack>
// }

// export function UpdateNoteMetadataForm({
//     originalNote, newMetadata, onNewMetadataChange
// }: {
//     kind: NoteKind,
//     originalNote: AnyNote,
//     newMetadata: AllAnyNoteMetadata,
//     onNewMetadataChange: (newMetadata: AllAnyNoteMetadata) => unknown
// }) {
//     const getIdsByName = useGetNoteIdsByName();
//     AnyNoteDS.updateAnyNote

//     // const [tags, setTags] = useState(() => originalNote.tags);

//     const extractOutlinks = useExtractNoteSemanticOutlinkNamesRecord();
//     const extractDates = useExtractNoteSemanticDateRecord();

//     const originalOutlinks = extractOutlinks(originalNote);
//     const originalDates = extractDates(originalNote);
//     // const [outlinks, setOutlinks] = useState(() => originalOutlinks);
//     // const [dates, setDates] = useState(() => originalDates);

//     // const [weight, setWeight] = useState(() =>
//     //     AnyNoteDS.hasWeight(originalNote) ? originalNote.weight : NoteWeight.from("standard"),
//     // );
//     // const [priority, setPriority] = useState(() =>
//     //     AnyNoteDS.hasPriority(originalNote) ? originalNote.priority : NotePriority.from("normal"),
//     // );

//     // const [newMetadata, setNewMetadata] = useState<AllAnyNoteMetadata>(() => {
//     //     return {
//     //         tags: originalNote.tags,

//     //         belongsTo: getIdsByName(originalOutlinks.belongsTo),
//     //         references: getIdsByName(originalOutlinks.references),
//     //         creators: getIdsByName(originalOutlinks.creators),

//     //         resolvedAt: originalDates.resolvedAt,
//     //         startedAt: originalDates.startedAt,
//     //         dueAt: originalDates.dueAt,

//     //         weight: AnyNoteDS.hasWeight(originalNote) ? originalNote.weight : NoteWeight.from("standard"),
//     //         priority: AnyNoteDS.hasPriority(originalNote) ? originalNote.priority : NotePriority.from("normal"),
//     //     }
//     // })

//     const updateNewMetadata = <K extends keyof AllAnyNoteMetadata>(key: K, value: AllAnyNoteMetadata[K]) => {
//         onNewMetadataChange({
//             ...newMetadata,
//             [key]: value
//         })
//     }


//     // const [isProcessing, setIsProcessing] = useState(false);
//     // const updateNote = useUpdateNoteMetadata(onUpdated, setIsProcessing);

//     // const update = async () => {
//     //     await updateNote(originalNote, {
//     //         tags,

//     //         belongsTo: getIdsByName(outlinks.belongsTo),
//     //         references: getIdsByName(outlinks.references),
//     //         creators: getIdsByName(outlinks.creators),

//     //         resolvedAt: dates.resolvedAt,
//     //         startedAt: dates.startedAt,
//     //         dueAt: dates.dueAt,

//     //         weight,
//     //         priority,
//     //     });
//     // };

//     return <>
//         <Field label={getLabelWithChanged(
//             "tags",
//             !newMetadata?.tags?.equals(originalNote.tags)
//         )}>
//             <NoteTagMultiSelect
//                 tags={newMetadata?.tags ?? originalNote.tags}
//                 onChange={(tags) => updateNewMetadata("tags", tags)}
//                 allowAddNew={true}
//             />
//         </Field>
//         {("weight" in originalNote) && <>
//             <Field label={getLabelWithChanged(
//                 "weight",
//                 !newMetadata?.weight?.equals(originalNote.weight)
//             )} labelSize="lg">
//                 <NoteWightSelect
//                     weight={weight}
//                     onChange={setWeight}
//                 />
//             </Field>
//         </>}

//         {("priority" in originalNote) && <>
//             <Field label={getLabelWithChanged(
//                 "priority",
//                 !priority.equals(originalNote.priority)
//             )} labelSize="lg">
//                 <NotePrioritySelect
//                     priority={priority}
//                     onChange={setPriority}
//                 />
//             </Field>
//         </>}

//         <Divider />

//         {noteDatesKeysMap[originalNote.kind].length > 2 &&
//             <Field label="dates" labelSize="lg">
//                 <NoteSemanticDatesInput
//                     kind={originalNote.kind}
//                     dates={dates}
//                     onChange={setDates}
//                     originalDates={originalDates}
//                 />
//             </Field>
//         }

//         <Field label="semantic outlinks" labelSize="lg">
//             <NoteSemanticOutlinksSelect
//                 kind={originalNote.kind}
//                 inputKind={originalNote.kind}
//                 outlinks={outlinks}
//                 onChange={setOutlinks}
//                 originalOutlinks={originalOutlinks}
//             />
//         </Field>
//     </>
// }