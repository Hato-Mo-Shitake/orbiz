import { useCallback } from "react"
import { ModalProps } from "../../app/modal.types"
import { OrbizResolver } from "../../app/orbiz-resolver.types"
import { OrbizSpace } from "../../app/orbiz-space.types"
import { IndexMap } from "../../app/stores/store.types"
import { CommandMap, QueryMap } from "../../app/workflows"
import { AnyNote, NoteId } from "../../domain/note"
import { OrbizContext } from "../context/context"
import { useCommand, useIndex, useOrbizResolver, useOrbizSpace, useQuery } from "../context/use-context"
import { NoteMetadataUpdater } from "../features/note/components/organism/note-metadata-updater"


type Props = {
    orbizSpace: OrbizSpace,
    indexMap: IndexMap,
    commandMap: CommandMap,
    queryMap: QueryMap,
    orbizResolver: OrbizResolver,
    defaultNoteId?: NoteId,
    onUpdated?: (note: AnyNote) => void,
}

export function useOpenNoteMetadataUpdaterModal() {
    const queryMap = useQuery();
    const commandMap = useCommand();
    const orbizSpace = useOrbizSpace();
    const indexMap = useIndex();
    const orbizResolver = useOrbizResolver();
    return useCallback(({ defaultNoteId, onUpdated }: { defaultNoteId?: NoteId, onUpdated?: (note: AnyNote) => void }) => {
        orbizSpace.modal.open(renderNoteMetadataUpdaterModal, {
            orbizSpace,
            indexMap,
            queryMap,
            orbizResolver,
            commandMap,
            defaultNoteId,
            onUpdated
        });
    }, [queryMap, orbizSpace, commandMap, indexMap, orbizResolver]);
}
export function renderNoteMetadataUpdaterModal({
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
        //         <CommandContext.Provider value={commandMap}>
        //             <QueryContext.Provider value={queryMap}>
        <OrbizContext
            orbizSpace={orbizSpace}
            indexMap={indexMap}
            commandMap={commandMap}
            queryMap={queryMap}
            orbizResolver={orbizResolver}
        >
            <NoteMetadataUpdater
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