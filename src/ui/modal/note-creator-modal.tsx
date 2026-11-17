import { useCallback } from "react"
import { ModalProps } from "../../app/modal.types"
import { OrbizSpace } from "../../app/orbiz-space.types"
import { CommandMap, QueryMap } from "../../app/workflows"
import { AnyNote } from "../../domain/note"
import { CommandContext, OrbizSpaceContext, QueryContext } from "../context/context"
import { useCommand, useOrbizSpace, useQuery } from "../context/use-context"
import { NoteCreator } from "../features/note/components/organism/note-creator"
import { DefaultNoteCreatorParams } from "../features/note/components/organism/note-creator.types"

type Props = {
    orbizSpace: OrbizSpace,
    // orbizResolver: OrbizResolver,
    // storeMap: StoreMap,
    // ioMap: IoMap,
    commandMap: CommandMap,
    queryMap: QueryMap,
    defaultParams?: DefaultNoteCreatorParams,
    onCreated?: (note: AnyNote) => unknown,
}

export function useOpenNoteCreatorModal() {
    const queryMap = useQuery();
    const commandMap = useCommand();
    const orbizSpace = useOrbizSpace();
    return useCallback(({ defaultParams, onCreated }: { defaultParams?: DefaultNoteCreatorParams, onCreated?: (note: AnyNote) => unknown }) => {
        orbizSpace.modal.open(renderNoteCreatorModal, {
            orbizSpace,
            queryMap,
            commandMap,
            defaultParams,
            onCreated
        });
    }, [queryMap, orbizSpace, commandMap]);
}
export function renderNoteCreatorModal({
    orbizSpace,
    // orbizResolver,
    // storeMap,
    // ioMap,
    commandMap,
    queryMap,
    defaultParams,
    onCreated,
    onClose
}: ModalProps<Props>) {
    return (
        <OrbizSpaceContext.Provider value={orbizSpace}>
            <CommandContext.Provider value={commandMap} >
                <QueryContext.Provider value={queryMap}>
                    <NoteCreator
                        defaultParams={defaultParams}
                        onCreated={async (note) => {
                            onCreated?.(note);
                            await orbizSpace.openFile(note.path)
                            onClose();
                        }}
                    />
                </QueryContext.Provider>
            </CommandContext.Provider>
        </OrbizSpaceContext.Provider>
    )
}