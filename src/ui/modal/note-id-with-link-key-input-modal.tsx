import { useCallback, useState } from "react";
import { UiUtilsFacades } from "../../_shared/ui-utils-facades";
import { ResultModalProps } from "../../app/modal.types";
import { QueryMap } from "../../app/workflows";
import { AnyNoteSemanticOutlinksKey, isAnyNoteSemanticOutlinksKey, NoteId, noteSemanticOutlinkKeysMap } from "../../domain/note";
import { QueryContext } from "../context/context";
import { useOrbizSpace, useQuery } from "../context/use-context";
import { NoteNameSuggestInput } from "../features/note/components/molecules/note-name-suggest-input";
import { useFindNote } from "../features/note/hooks/query/use-get-note";
import { useFindNoteIdByName } from "../features/note/hooks/query/use-get-note-id-by-name";
import { Button } from "../shared/components/atoms/button";
import { Header } from "../shared/components/atoms/header";
import { VStack } from "../shared/components/atoms/stack";
import { Text } from "../shared/components/atoms/text";
import { Field } from "../shared/components/molecules/field";
import { SegmentedControl } from "../shared/components/molecules/segmented-control";



type Props = {
    onSubmit: (id: NoteId, linkKey: AnyNoteSemanticOutlinksKey) => void,
    title?: string,
    defaultNoteId?: NoteId,
}

function NoteIdWithLinkKeyInputModal({ onSubmit, title, defaultNoteId }: Props) {

    const findNoteIdByName = useFindNoteIdByName();
    const findNote = useFindNote();

    const [noteId, setNoteId] = useState(defaultNoteId);
    const note = noteId ? findNote(noteId) : undefined;

    const [linkKey, setLinkKey] = useState("references")

    const handleSubmit = () => {
        if (!isAnyNoteSemanticOutlinksKey(linkKey)) {
            UiUtilsFacades.alert(`Invalid link key: ${linkKey}`);
            return;
        }

        if (!noteId) {
            UiUtilsFacades.alert("note-id empty.")
            return;
        }

        onSubmit(noteId, linkKey)
    }
    return (
        <VStack>
            <Header level={2}>{title}</Header>
            <Field label="name" labelSize="lg">
                <NoteNameSuggestInput
                    onSelect={name => setNoteId(findNoteIdByName(name))}
                />
                <Text weight="bold" variant="accent">
                    target: 【{note?.name.value ?? "null"}】
                </Text>
            </Field>
            <Field label="link key" labelSize="lg">
                {note && <SegmentedControl
                    options={noteSemanticOutlinkKeysMap[note.kind].map(k => ({ label: k, value: k }))}
                    value={linkKey}
                    onChange={setLinkKey}
                />}
            </Field>
            <Button onClick={handleSubmit}>
                Submit!
            </Button>
        </VStack>
    )
}

type BaseProps = {
    title?: string,
    defaultNoteId?: NoteId,
    queryMap: QueryMap,
    // storeMap: StoreMap,
    // orbizResolver: OrbizResolver,
}

type Result = { id: NoteId, linkKey: AnyNoteSemanticOutlinksKey };


export function useOpenNoteIdWithLinkKeyInputModal() {
    const queryMap = useQuery();
    const orbizSpace = useOrbizSpace();
    return useCallback(async ({
        title, defaultNoteId
    }: Omit<BaseProps, "queryMap">) => {
        return await orbizSpace.modal.openAndGetResult(renderNoteIdWithLinkKeyInputModal, {
            orbizSpace,
            queryMap,
            title,
            defaultNoteId
        });
    }, [queryMap, orbizSpace]);
}
export function renderNoteIdWithLinkKeyInputModal({
    title,
    defaultNoteId,
    onSubmit,
    queryMap,
    // storeMap,
    // orbizResolver,
}: ResultModalProps<BaseProps, Result>) {
    return <QueryContext.Provider value={queryMap}>
        <NoteIdWithLinkKeyInputModal
            onSubmit={(id, linkKey) => {
                onSubmit({
                    id,
                    linkKey
                });
            }}
            title={title}
            defaultNoteId={defaultNoteId}
        />
    </QueryContext.Provider>
    // <StoreContext.Provider value={storeMap}>
    //     <OrbizResolverContext.Provider value={orbizResolver}>

    //     </OrbizResolverContext.Provider>
    // </StoreContext.Provider>
}