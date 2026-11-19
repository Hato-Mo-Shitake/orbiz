import { useCallback, useState } from "react";
import { UiUtilsFacades } from "../../_shared/ui-utils-facades";
import { ResultModalProps } from "../../app/modal.types";
import { OrbizResolver } from "../../app/orbiz-resolver.types";
import { IndexMap } from "../../app/stores/store.types";
import { QueryMap } from "../../app/workflows";
import { AnyNoteSemanticOutlinksKey, isAnyNoteSemanticOutlinksKey, NoteId, noteSemanticOutlinkKeysMap } from "../../domain/note";
import { OrbizContext } from "../context/context";
import { useIndex, useOrbizResolver, useOrbizSpace, useQuery } from "../context/use-context";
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
    indexMap: IndexMap,
    orbizResolver: OrbizResolver,
}

type Result = { id: NoteId, linkKey: AnyNoteSemanticOutlinksKey };

export function useOpenNoteIdWithLinkKeyInputModal() {
    const queryMap = useQuery();
    const orbizSpace = useOrbizSpace();
    const indexMap = useIndex();
    const orbizResolver = useOrbizResolver();
    return useCallback(async ({
        title, defaultNoteId
    }: Omit<BaseProps, "queryMap">) => {
        return await orbizSpace.modal.openAndGetResult(renderNoteIdWithLinkKeyInputModal, {
            orbizSpace,
            orbizResolver,
            indexMap,
            queryMap,
            title,
            defaultNoteId
        });
    }, [queryMap, orbizSpace, indexMap, orbizResolver]);
}
export function renderNoteIdWithLinkKeyInputModal({
    title,
    defaultNoteId,
    onSubmit,
    queryMap,
    indexMap,
    orbizResolver,
}: ResultModalProps<BaseProps, Result>) {
    return <OrbizContext
        indexMap={indexMap}
        queryMap={queryMap}
        orbizResolver={orbizResolver}
    >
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
    </OrbizContext>
}