import { useCallback } from "react"
import { ModalProps } from "../../app/modal.types"
import { OrbizResolver } from "../../app/orbiz-resolver.types"
import { OrbizSpace } from "../../app/orbiz-space.types"
import { IndexMap } from "../../app/stores/store.types"
import { CommandMap, QueryMap } from "../../app/workflows"
import { AnyNote, NoteId } from "../../domain/note"
import { OrbizContext } from "../context/context"
import { useCommand, useIndex, useOrbizResolver, useOrbizSpace, useQuery } from "../context/use-context"
import { NoteNameUpdater } from "../features/note/components/organism/note-name-updater"


type Props = {
    orbizSpace: OrbizSpace,
    indexMap: IndexMap,
    commandMap: CommandMap,
    queryMap: QueryMap,
    orbizResolver: OrbizResolver,
    defaultNoteId?: NoteId,
    onUpdated?: (note: AnyNote) => void,
}

export function useOpenNoteNameUpdaterModal() {
    const queryMap = useQuery();
    const commandMap = useCommand();
    const orbizSpace = useOrbizSpace();
    const indexMap = useIndex();
    const orbizResolver = useOrbizResolver();
    return useCallback(({ defaultNoteId, onUpdated }: { defaultNoteId?: NoteId, onUpdated?: (note: AnyNote) => void }) => {
        orbizSpace.modal.open(renderNoteNameUpdaterModal, {
            orbizSpace,
            orbizResolver,
            indexMap,
            queryMap,
            commandMap,
            defaultNoteId,
            onUpdated
        });
    }, [queryMap, orbizSpace, commandMap, indexMap, orbizResolver]);
}
export function renderNoteNameUpdaterModal({
    orbizSpace,
    indexMap,
    commandMap,
    queryMap,
    orbizResolver,
    defaultNoteId,
    onUpdated,
    onClose
}: ModalProps<Props>) {
    return (
        // <OrbizSpaceContext.Provider value={orbizSpace}>
        //     <IndexContext.Provider value={indexMap}>
        //         <CommandContext.Provider value={commandMap} >
        //             <QueryContext.Provider value={queryMap}>
        <OrbizContext
            orbizSpace={orbizSpace}
            indexMap={indexMap}
            commandMap={commandMap}
            queryMap={queryMap}
            orbizResolver={orbizResolver}
        >
            <NoteNameUpdater
                defaultNoteId={defaultNoteId}
                onUpdated={async (note) => {
                    onUpdated?.(note);
                    await orbizSpace.openFile(note.path)
                    onClose();
                }}
            />
        </OrbizContext>

        //             </QueryContext.Provider>
        //         </CommandContext.Provider>
        //     </IndexContext.Provider>
        // </OrbizSpaceContext.Provider>
    )
}