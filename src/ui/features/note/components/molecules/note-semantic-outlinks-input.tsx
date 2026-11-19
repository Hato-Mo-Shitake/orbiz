import { useState } from "react";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { AnyNote, AnyNoteDS, AnyNoteSemanticOutlinksKey, AnyNoteSemanticOutlinksRecord, NoteIdList, NoteKind, NoteName, noteSemanticOutlinkKeysMap } from "../../../../../domain/note";
import { Button } from "../../../../shared/components/atoms/button";
import { HStack, VStack } from "../../../../shared/components/atoms/stack";
import { Field } from "../../../../shared/components/molecules/field";
import { labelWithChanged } from "../../../../shared/components/molecules/label-with-changed";
import { MultiSelectStack } from "../../../../shared/components/molecules/multi-select-stack";
import { useFindNoteIdByName } from "../../hooks/query/use-get-note-id-by-name";
import { useExtractNoteSemanticOutlinkNamesRecord } from "../../hooks/use-extract-from-note";
import { NoteNameSuggestInput } from "./note-name-suggest-input";
import { NoteSemanticLinkKeySelect } from "./note-semantic-outlinks-key-select";


type Props = {
    noteKind: NoteKind,
    inputNoteKind?: NoteKind,
    originalNote?: AnyNote,
    outlinks?: AnyNoteSemanticOutlinksRecord,
    onChange: (outlinks: AnyNoteSemanticOutlinksRecord) => void,
}

export const NoteSemanticOutlinksInput = ({
    noteKind,
    inputNoteKind = "knowledge",
    originalNote,
    outlinks,
    onChange,
}: Props) => {
    const findIdByName = useFindNoteIdByName();
    const extractOutlinkNames = useExtractNoteSemanticOutlinkNamesRecord();

    const originalOutlinks: AnyNoteSemanticOutlinksRecord = originalNote
        ? AnyNoteDS.extractNoteSemanticOutlinksRecord(originalNote)
        : {
            "belongsTo": undefined,
            "references": undefined,
            "creators": undefined,
        }
    const [selectNoteNames, setSelectNoteNames] = useState<Record<AnyNoteSemanticOutlinksKey, readonly string[]>>(() => {
        if (originalNote !== undefined) {
            const namesRecord = extractOutlinkNames(originalNote);
            return {
                "belongsTo": namesRecord["belongsTo"]?.value ?? [],
                "references": namesRecord["references"]?.value ?? [],
                "creators": namesRecord["creators"]?.value ?? [],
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
    const [outlinkName, setOutlinkName] = useState<NoteName | undefined>();

    const addOutlink = () => {
        if (!outlinkName) return;
        const noteId = findIdByName(outlinkName);
        if (!noteId) {
            UiUtilsFacades.alert(`Not found note: ${outlinkName.value}`);
            return;
        }

        if (outlinks === undefined) {
            onChange({
                "belongsTo": undefined,
                "references": undefined,
                "creators": undefined,
            });
        } else {
            onChange({
                ...outlinks,
                [linkKey]: outlinks[linkKey]?.add(noteId),
            });
        }

        setOutlinkInput("");
    };

    const removeOutlink = (linkKey: AnyNoteSemanticOutlinksKey, names: string[], removedName: string) => {
        try {
            const removedId = findIdByName(NoteName.from(removedName));
            if (removedId === undefined) {
                UiUtilsFacades.alert(`Fatal error: not found note id: ${removedName}`);
                return;
            }
            if (outlinks?.[linkKey] === undefined) {
                UiUtilsFacades.alert(`Fatal error: outlinks is undefined, key: ${linkKey}`);
                return;
            }

            onChange({
                ...outlinks,
                [linkKey]: outlinks[linkKey].remove(removedId),
            });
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
        <VStack>
            <NoteSemanticLinkKeySelect
                noteKind={noteKind}
                linkKey={linkKey}
                onChange={setLinkKey}
            />
            <HStack>
                <NoteNameSuggestInput
                    defaultKind={inputNoteKind}
                    value={outlinkInput}
                    onChange={setOutlinkInput}
                    onSelect={setOutlinkName}
                    onMatch={setOutlinkName}
                />
                <Button onClick={addOutlink}>Add</Button>
            </HStack>

            {outlinksKeys.map((key) => {
                const originalIds = originalOutlinks[key] ?? NoteIdList.empty();
                const outlinkIds = outlinks?.[key] ?? NoteIdList.empty();
                const isChanged = !originalIds.equals(outlinkIds);
                return <Field key={key} label={labelWithChanged(key, isChanged)}>
                    <MultiSelectStack
                        values={selectNoteNames[key]}
                        onChange={(names, removedName) => removeOutlink(key, names, removedName)}
                    />
                </Field>
            })}
        </VStack>
    </>)
}