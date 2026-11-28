import { useCallback } from "react"
import { ModalProps } from "../../app/modal.types"
import { OrbizResolver } from "../../app/orbiz-resolver.types"
import { OrbizSpace } from "../../app/orbiz-space.types"
import { IndexMap } from "../../app/stores/store.types"
import { CommandMap, QueryMap } from "../../app/workflows"
import { AnyNote } from "../../domain/note"
import { OrbizContext } from "../context/context"
import { useCommand, useIndex, useOrbizResolver, useOrbizSpace, useQuery } from "../context/use-context"
import { NoteCreator } from "../features/note/components/organism/note-creator"
import { DefaultNoteCreatorParams } from "../features/note/components/organism/note-creator.types"

type Props = {
    orbizSpace: OrbizSpace,
    orbizResolver: OrbizResolver,
    indexMap: IndexMap,
    commandMap: CommandMap,
    queryMap: QueryMap,
    defaultParams?: DefaultNoteCreatorParams,
    onCreated?: (note: AnyNote) => unknown,
}

type HookProps = { defaultParams?: DefaultNoteCreatorParams, onCreated?: (note: AnyNote) => unknown }
export function useOpenNoteCreatorModal() {
    const queryMap = useQuery();
    const commandMap = useCommand();
    const orbizSpace = useOrbizSpace();
    const indexMap = useIndex();
    const orbizResolver = useOrbizResolver();
    return useCallback((props?: HookProps) => {
        orbizSpace.modal.open(renderNoteCreatorModal, {
            orbizSpace,
            indexMap,
            queryMap,
            orbizResolver,
            commandMap,
            defaultParams: props?.defaultParams,
            onCreated: props?.onCreated
        });
    }, [queryMap, orbizSpace, commandMap, indexMap, orbizResolver]);
}
export function renderNoteCreatorModal({
    orbizSpace,
    orbizResolver,
    indexMap,
    commandMap,
    queryMap,
    defaultParams,
    onCreated,
    onClose
}: ModalProps<Props>) {
    return (
        // <OrbizSpaceContext.Provider value={orbizSpace}>
        //     <CommandContext.Provider value={commandMap} >
        //         <QueryContext.Provider value={queryMap}>
        <OrbizContext
            orbizSpace={orbizSpace}
            indexMap={indexMap}
            commandMap={commandMap}
            queryMap={queryMap}
            orbizResolver={orbizResolver}
        >
            <NoteCreator
                defaultParams={defaultParams}
                onCreated={async (note) => {
                    onCreated?.(note);
                    await orbizSpace.openFile(note.path)
                    onClose();
                }}
            />
        </OrbizContext>

        //         </QueryContext.Provider>
        //     </CommandContext.Provider>
        // </OrbizSpaceContext.Provider>
    )
}