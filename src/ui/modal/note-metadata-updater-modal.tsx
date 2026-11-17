import { useCallback } from "react"
import { ModalProps } from "../../app/modal.types"
import { OrbizSpace } from "../../app/orbiz-space.types"
import { CommandMap, QueryMap } from "../../app/workflows"
import { AnyNote, NoteId } from "../../domain/note"
import { CommandContext, OrbizSpaceContext, QueryContext } from "../context/context"
import { useCommand, useOrbizSpace, useQuery } from "../context/use-context"
import { NoteMetadataUpdater } from "../features/note/components/organism/note-metadata-updater"


type Props = {
    orbizSpace: OrbizSpace,
    // orbizResolver: OrbizResolver,
    // storeMap: StoreMap,
    // ioMap: IoMap,
    commandMap: CommandMap,
    queryMap: QueryMap,
    defaultNoteId?: NoteId,
    onUpdated?: (note: AnyNote) => void,
}

export function useOpenNoteMetadataUpdaterModal() {
    const queryMap = useQuery();
    const commandMap = useCommand();
    const orbizSpace = useOrbizSpace();
    return useCallback(({ defaultNoteId, onUpdated }: { defaultNoteId?: NoteId, onUpdated?: (note: AnyNote) => void }) => {
        orbizSpace.modal.open(renderNoteMetadataUpdaterModal, {
            orbizSpace,
            queryMap,
            commandMap,
            defaultNoteId,
            onUpdated
        });
    }, [queryMap, orbizSpace, commandMap]);
}
export function renderNoteMetadataUpdaterModal({
    orbizSpace,
    // orbizResolver,
    // storeMap,
    // ioMap,
    commandMap,
    queryMap,
    defaultNoteId,
    onUpdated,
    onClose
}: ModalProps<Props>) {
    return (
        // <StoreContext.Provider value={storeMap}>
        <OrbizSpaceContext.Provider value={orbizSpace}>
            {/* <OrbizResolverContext.Provider value={orbizResolver}>
                    <IoContext.Provider value={ioMap}> */}
            <CommandContext.Provider value={commandMap}>
                <QueryContext.Provider value={queryMap}>
                    <NoteMetadataUpdater
                        defaultNoteId={defaultNoteId}
                        onUpdated={async (note) => {
                            onUpdated?.(note);
                            await orbizSpace.openFile(note.path)
                            onClose();
                        }}
                    />
                </QueryContext.Provider>
            </CommandContext.Provider>
            {/* </IoContext.Provider> */}
            {/* </OrbizResolverContext.Provider> */}
        </OrbizSpaceContext.Provider>
        // </StoreContext.Provider>
    )
}