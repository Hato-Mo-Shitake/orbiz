import { useCallback, useState } from "react";
import { ResultModalProps } from "../../app/modal.types";
import { OrbizResolver } from "../../app/orbiz-resolver.types";
import { OrbizSpace } from "../../app/orbiz-space.types";
import { IndexMap } from "../../app/stores/store.types";
import { QueryMap } from "../../app/workflows";
import { NoteFilter, NoteTagList } from "../../domain/note";
import { OrbizContext } from "../context/context";
import { useIndex, useOrbizResolver, useOrbizSpace, useQuery } from "../context/use-context";
import { NoteKindMultiSelect } from "../features/note/components/molecules/note-kind-multi-select";
import { NoteTagMultiSelect } from "../features/note/components/molecules/note-tag-multi-select";
import { Button } from "../shared/components/atoms/button";
import { VStack } from "../shared/components/atoms/stack";
import { Field } from "../shared/components/molecules/field";
import { SegmentedControl } from "../shared/components/molecules/segmented-control";


type Props = {
    defaultFilter?: NoteFilter
    onSubmit: (filter: NoteFilter) => void,
}
function NoteFilterInputModal(
    { defaultFilter, onSubmit }: Props
) {
    const [filter, setFilter] = useState<NoteFilter>(defaultFilter || {});

    const setAttr = <K extends keyof NoteFilter>(
        key: K,
        value: NoteFilter[K]
    ) => {
        setFilter(prev => ({
            ...prev,
            [key]: value
        }));
    }

    return (<>
        <VStack>
            <Field label="in kinds">
                <NoteKindMultiSelect
                    kinds={filter["kind"]?.inKinds || []}
                    onChange={kinds => setAttr("kind", { inKinds: kinds })}
                />
            </Field>
            <Field label="tags">
                <SegmentedControl
                    options={["union", "intersect"].map(v => ({ value: v, label: v }))}
                    value={filter.tag?.type || "union"}
                    onChange={type => {
                        setAttr("tag", {
                            type: (type as "union" | "intersect"),
                            tags: filter.tag?.tags || NoteTagList.empty(),
                        })
                    }}
                />
                <NoteTagMultiSelect
                    tags={filter.tag?.tags || NoteTagList.empty()}
                    onChange={tags => {
                        setAttr("tag", {
                            type: filter.tag?.type || "union",
                            tags: tags,
                        })
                    }}
                />
            </Field>

            <Button onClick={() => {
                onSubmit(filter)
            }}>
                Filter
            </Button>
        </VStack>
    </>)
}

type BaseProps = {
    orbizSpace: OrbizSpace,
    indexMap: IndexMap,
    queryMap: QueryMap,
    orbizResolver: OrbizResolver,
    defaultFilter?: NoteFilter,
}
type Result = NoteFilter;

export function useOpenNoteFilterInputModal() {
    const queryMap = useQuery();
    const orbizSpace = useOrbizSpace();
    const indexMap = useIndex();
    const orbizResolver = useOrbizResolver();
    return useCallback(async (defaultFilter?: NoteFilter) => {
        return await orbizSpace.modal.openAndGetResult(renderNoteFilterInputModal, {
            orbizSpace,
            indexMap,
            orbizResolver,
            queryMap,
            defaultFilter
        });
    }, [queryMap, orbizSpace, indexMap, orbizResolver]);
}
export function renderNoteFilterInputModal({
    orbizSpace,
    queryMap,
    orbizResolver,
    defaultFilter,
    onSubmit,
    onClose
}: ResultModalProps<BaseProps, Result>) {
    return (
        // <OrbizSpaceContext.Provider value={orbizSpace}>
        //     <QueryContext.Provider value={queryMap}>
        <OrbizContext
            queryMap={queryMap}
            orbizResolver={orbizResolver}
            orbizSpace={orbizSpace}
        >
            <NoteFilterInputModal
                defaultFilter={defaultFilter}
                onSubmit={onSubmit}
            />
        </OrbizContext>

        //     {/* </QueryContext.Provider>
        // </OrbizSpaceContext.Provider> */}
    )
}