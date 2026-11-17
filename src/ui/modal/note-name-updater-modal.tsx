import { useCallback } from "react"
import { ModalProps } from "../../app/modal.types"
import { OrbizSpace } from "../../app/orbiz-space.types"
import { CommandMap, QueryMap } from "../../app/workflows"
import { AnyNote, NoteId } from "../../domain/note"
import { CommandContext, OrbizSpaceContext, QueryContext } from "../context/context"
import { useCommand, useOrbizSpace, useQuery } from "../context/use-context"
import { NoteNameUpdater } from "../features/note/components/organism/note-name-updater"


type Props = {
    orbizSpace: OrbizSpace,
    // orbizResolver: OrbizResolver,
    // indexMap: IndexMap,
    // ioMap: IoMap,
    commandMap: CommandMap,
    queryMap: QueryMap,
    defaultNoteId?: NoteId,
    onUpdated?: (note: AnyNote) => void,
}

export function useOpenNoteNameUpdaterModal() {
    const queryMap = useQuery();
    const commandMap = useCommand();
    const orbizSpace = useOrbizSpace();
    return useCallback(({ defaultNoteId, onUpdated }: { defaultNoteId?: NoteId, onUpdated?: (note: AnyNote) => void }) => {
        orbizSpace.modal.open(renderNoteNameUpdaterModal, {
            orbizSpace,
            queryMap,
            commandMap,
            defaultNoteId,
            onUpdated
        });
    }, [queryMap, orbizSpace, commandMap]);
}
export function renderNoteNameUpdaterModal({
    orbizSpace,
    // orbizResolver,
    // IndexMap,
    // ioMap,
    commandMap,
    queryMap,
    defaultNoteId,
    onUpdated,
    onClose
}: ModalProps<Props>) {
    return (
        // <StoreContext.Provider value={IndexMap}>
        <OrbizSpaceContext.Provider value={orbizSpace}>
            {/* <OrbizResolverContext.Provider value={orbizResolver}> */}
            {/* <IoContext.Provider value={ioMap}> */}
            <CommandContext.Provider value={commandMap} >
                <QueryContext.Provider value={queryMap}>
                    <NoteNameUpdater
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