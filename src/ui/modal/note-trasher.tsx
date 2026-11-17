import { useCallback } from "react"
import { Path } from "../../_shared/path.vo"
import { ModalProps } from "../../app/modal.types"
import { OrbizSpace } from "../../app/orbiz-space.types"
import { CommandMap, QueryMap } from "../../app/workflows"
import { NoteId } from "../../domain/note"
import { CommandContext, OrbizSpaceContext, QueryContext } from "../context/context"
import { useCommand, useOrbizSpace, useQuery } from "../context/use-context"
import { NoteTrasher } from "../features/app/components/organism/note-trasher"


type Props = {
    orbizSpace: OrbizSpace,
    // orbizResolver: OrbizResolver,
    // storeMap: StoreMap,
    // ioMap: IoMap,
    commandMap: CommandMap,
    queryMap: QueryMap,
    defaultNoteId?: NoteId,
    onTrashed?: (path: Path) => void,
}


export function useOpenNoteTrasherModal() {
    const queryMap = useQuery();
    const commandMap = useCommand();
    const orbizSpace = useOrbizSpace();
    return useCallback(({ defaultNoteId, onTrashed }: { defaultNoteId?: NoteId, onTrashed?: (path: Path) => void }) => {
        orbizSpace.modal.open(renderNoteTrasherModal, {
            orbizSpace,
            queryMap,
            commandMap,
            defaultNoteId,
            onTrashed
        });
    }, [queryMap, orbizSpace, commandMap]);
}
export function renderNoteTrasherModal({
    orbizSpace,
    // orbizResolver,
    // storeMap,
    // ioMap,
    commandMap,
    queryMap,
    defaultNoteId,
    onTrashed,
    onClose
}: ModalProps<Props>) {
    return (
        // <StoreContext.Provider value={storeMap}>
        <OrbizSpaceContext.Provider value={orbizSpace}>
            {/* <OrbizResolverContext.Provider value={orbizResolver}>
                    <IoContext.Provider value={ioMap}> */}
            <CommandContext.Provider value={commandMap}>
                <QueryContext.Provider value={queryMap}>
                    <NoteTrasher
                        defaultNoteId={defaultNoteId}
                        onTrashed={(path) => {
                            onTrashed?.(path);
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