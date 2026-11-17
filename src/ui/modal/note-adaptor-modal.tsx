import { Path } from "../../_shared/path.vo"
import { ModalProps } from "../../app/modal.types"
import { OrbizSpace } from "../../app/orbiz-space.types"
import { LatestActiveOrbizFileStore } from "../../app/stores/latest-active-orbiz-file-store"
import { CommandMap, QueryMap } from "../../app/workflows"
import { AnyNote } from "../../domain/note"
import { CommandContext, OrbizSpaceContext, QueryContext } from "../context/context"
import { NoteAdaptor } from "../features/note/components/organism/note-adaptor"
import { DefaultNoteCreatorParams } from "../features/note/components/organism/note-creator.types"

type Props = {
    basedFilePath: Path,
    defaultParams?: DefaultNoteCreatorParams,
    onSubmit: (value: AnyNote) => void,
    orbizSpace: OrbizSpace,
    latestActiveOrbizFileStore: LatestActiveOrbizFileStore,
    commandMap: CommandMap,
    queryMap: QueryMap,
    // orbizResolver: OrbizResolver,
    // storeMap: StoreMap,
    // ioMap: IoMap,

}

export function renderNoteAdaptorModal({
    basedFilePath,
    orbizSpace,
    // orbizResolver,
    // storeMap,
    // ioMap,
    commandMap,
    queryMap,
    latestActiveOrbizFileStore,
    defaultParams,
    onSubmit,
    onClose
}: ModalProps<Props>) {
    return (
        // <StoreContext.Provider value={storeMap}>
        <OrbizSpaceContext.Provider value={orbizSpace}>
            {/* <OrbizResolverContext.Provider value={orbizResolver}> */}
            {/* <IoContext.Provider value={ioMap}> */}
            <CommandContext.Provider value={commandMap} >
                <QueryContext.Provider value={queryMap}>
                    <NoteAdaptor
                        basedFilePath={basedFilePath}
                        defaultParams={defaultParams}
                        onAdapted={async (note) => {
                            onSubmit(note);
                            latestActiveOrbizFileStore.setActivePath(note.path.value);
                            await orbizSpace.openFile(note.path);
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