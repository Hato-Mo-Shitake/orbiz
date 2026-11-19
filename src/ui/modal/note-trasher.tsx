import { useCallback } from "react"
import { Path } from "../../_shared/path.vo"
import { ModalProps } from "../../app/modal.types"
import { OrbizResolver } from "../../app/orbiz-resolver.types"
import { OrbizSpace } from "../../app/orbiz-space.types"
import { IndexMap } from "../../app/stores/store.types"
import { CommandMap, QueryMap } from "../../app/workflows"
import { NoteId } from "../../domain/note"
import { OrbizContext } from "../context/context"
import { useCommand, useIndex, useOrbizResolver, useOrbizSpace, useQuery } from "../context/use-context"
import { NoteTrasher } from "../features/app/components/organism/note-trasher"


type Props = {
    orbizSpace: OrbizSpace,
    indexMap: IndexMap,
    commandMap: CommandMap,
    queryMap: QueryMap,
    orbizResolver: OrbizResolver,
    defaultNoteId?: NoteId,
    onTrashed?: (path: Path) => void,
}


export function useOpenNoteTrasherModal() {
    const queryMap = useQuery();
    const commandMap = useCommand();
    const orbizSpace = useOrbizSpace();
    const indexMap = useIndex();
    const orbizResolver = useOrbizResolver();
    return useCallback(({ defaultNoteId, onTrashed }: { defaultNoteId?: NoteId, onTrashed?: (path: Path) => void }) => {
        orbizSpace.modal.open(renderNoteTrasherModal, {
            orbizSpace,
            indexMap,
            queryMap,
            orbizResolver,
            commandMap,
            defaultNoteId,
            onTrashed
        });
    }, [queryMap, orbizSpace, commandMap, indexMap, orbizResolver]);
}
export function renderNoteTrasherModal({
    orbizSpace,
    indexMap,
    commandMap,
    orbizResolver,
    queryMap,
    defaultNoteId,
    onTrashed,
    onClose
}: ModalProps<Props>) {
    return (
        // <OrbizSpaceContext.Provider value={orbizSpace}>
        //     <IndexContext.Provider value={indexMap}>
        //         <CommandContext.Provider value={commandMap}>
        //             <QueryContext.Provider value={queryMap}>
        <OrbizContext
            orbizSpace={orbizSpace}
            orbizResolver={orbizResolver}
            commandMap={commandMap}
            queryMap={queryMap}
            indexMap={indexMap}
        >
            <NoteTrasher
                defaultNoteId={defaultNoteId}
                onTrashed={(path) => {
                    onTrashed?.(path);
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