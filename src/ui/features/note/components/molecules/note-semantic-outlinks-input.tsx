import { useState } from "react";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { AnyNote, AnyNoteDS, AnyNoteSemanticOutlinksKey, AnyNoteSemanticOutlinksRecord, NoteIdList, NoteKind, NoteName, noteSemanticOutlinkKeysMap } from "../../../../../domain/note";
import { Button } from "../../../../shared/components/atoms/button";
import { HStack } from "../../../../shared/components/atoms/stack";
import { Field } from "../../../../shared/components/molecules/field";
import { labelWithChanged } from "../../../../shared/components/molecules/label-with-changed";
import { MultiSelectStack } from "../../../../shared/components/molecules/multi-select-stack";
import { useFindNoteIdByName } from "../../hooks/query/use-get-note-id-by-name";
import { useGetNoteNames } from "../../hooks/query/use-get-note-name";
import { noteSemanticLinkLabelMap } from "../note.const";
import { NoteNameSuggestInput } from "./note-name-suggest-input";
import { NoteSemanticLinkKeySelect } from "./note-semantic-outlinks-key-select";


type Props = {
    noteKind: NoteKind,
    inputNoteKind?: NoteKind,
    originalNote?: AnyNote,
    outlinks?: AnyNoteSemanticOutlinksRecord,
    onChange: (outlinks: AnyNoteSemanticOutlinksRecord, changedLinkKey: AnyNoteSemanticOutlinksKey, names: readonly string[]) => void,
}

export const NoteSemanticOutlinksInput = ({
    noteKind,
    inputNoteKind = "knowledge",
    originalNote,
    outlinks,
    onChange,
}: Props) => {
    const findIdByName = useFindNoteIdByName();
    // const extractOutlinkNames = useExtractNoteSemanticOutlinkNamesRecord();
    const getNoteNames = useGetNoteNames();

    const originalOutlinks: AnyNoteSemanticOutlinksRecord = originalNote
        ? AnyNoteDS.extractNoteSemanticOutlinksRecord(originalNote)
        : {
            "belongsTo": undefined,
            "references": undefined,
            "creators": undefined,
        }
    const [selectNoteNames, setSelectNoteNames] = useState<Record<AnyNoteSemanticOutlinksKey, readonly string[]>>(() => {
        if (outlinks !== undefined) {
            return {
                "belongsTo": outlinks["belongsTo"]
                    ? getNoteNames(outlinks["belongsTo"]).value : [],
                "references": outlinks["references"]
                    ? getNoteNames(outlinks["references"]).value : [],
                "creators": outlinks["creators"]
                    ? getNoteNames(outlinks["creators"]).value : [],
            }
        } else {
            return {
                "belongsTo": [] as string[],
                "references": [] as string[],
                "creators": [] as string[],
            };
        }
    });

    const [linkKey, setLinkKey] = useState<AnyNoteSemanticOutlinksKey>("belongsTo");

    const outlinksKeys = noteSemanticOutlinkKeysMap[noteKind]

    const [outlinkInput, setOutlinkInput] = useState("");

    const addOutlink = (name: NoteName | string) => {
        try {
            const outlinkName = typeof name === "string" ? NoteName.from(name) : name;

            const noteId = findIdByName(outlinkName);
            if (!noteId) {
                UiUtilsFacades.alert(`Not found note: ${outlinkName.value}`);
                return;
            }

            const newNames = [...selectNoteNames[linkKey], outlinkName.value];

            if (outlinks === undefined) {
                const defaultOutlinks = {
                    "belongsTo": undefined,
                    "references": undefined,
                    "creators": undefined,
                }
                onChange({
                    ...defaultOutlinks,
                    [linkKey]: NoteIdList.fromNoteIdArray([noteId]),
                }, linkKey, newNames);
            } else {
                onChange({
                    ...outlinks,
                    [linkKey]: outlinks[linkKey]?.add(noteId) ?? NoteIdList.fromNoteIdArray([noteId]),
                }, linkKey, newNames);
            }

            setSelectNoteNames((old) => {
                return {
                    ...old,
                    [linkKey]: newNames,
                }
            });
            setOutlinkInput("");
        } catch (e) {
            UiUtilsFacades.alertError(e)
        }
    };

    const removeOutlink = (linkKey: AnyNoteSemanticOutlinksKey, names: string[], removedName: string) => {
        try {
            const removedId = findIdByName(NoteName.from(removedName));
            if (removedId === undefined) {
                UiUtilsFacades.alert(`Fatal error: not found note id: ${removedName}`);
                return;
            }

            if (outlinks?.[linkKey] === undefined) {
                UiUtilsFacades.alert(`Fatal error: outlinks is undefined, key: ${linkKey}, removedName: ${removedName}`);
                return;
            }

            onChange({
                ...outlinks,
                [linkKey]: outlinks[linkKey].remove(removedId),
            }, linkKey, names);
            setSelectNoteNames(currentNames => {
                return {
                    ...currentNames,
                    [linkKey]: names
                }
            });
        } catch (e) {
            if (e instanceof Error) {
                UiUtilsFacades.alert(e.message);
            } else {
                UiUtilsFacades.alert("Unknown error.");
                console.error(e);
            }
        }
    };

    return (<>
        <Field label="semantic outlinks" labelSize="lg">
            <HStack>
                <NoteNameSuggestInput
                    defaultKind={inputNoteKind}
                    value={outlinkInput}
                    onChange={setOutlinkInput}
                    onSelect={addOutlink}
                />
                <Button onClick={() => addOutlink(outlinkInput)}>Add</Button>
            </HStack>
            <NoteSemanticLinkKeySelect
                noteKind={noteKind}
                linkKey={linkKey}
                onChange={setLinkKey}
            />

            {outlinksKeys.map((key) => {
                const originalIds = originalOutlinks[key] ?? NoteIdList.empty();
                const outlinkIds = outlinks?.[key] ?? NoteIdList.empty();
                const isChanged = originalNote ? !originalIds.equals(outlinkIds) : false;
                return <Field key={key} label={labelWithChanged(noteSemanticLinkLabelMap["outlink"][key], isChanged)}>
                    <MultiSelectStack
                        values={selectNoteNames[key]}
                        onChange={(names, removedName) => removeOutlink(key, names, removedName)}
                    />
                </Field>
            })}
        </Field>
    </>)
}