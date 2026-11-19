import { Path } from "../../_shared/path.vo"
import { ModalProps } from "../../app/modal.types"
import { OrbizResolver } from "../../app/orbiz-resolver.types"
import { OrbizSpace } from "../../app/orbiz-space.types"
import { ActiveOrbizFileHistoryStore } from "../../app/stores/active-orbiz-file-history-store"
import { IndexMap } from "../../app/stores/store.types"
import { CommandMap, QueryMap } from "../../app/workflows"
import { AnyNote } from "../../domain/note"
import { OrbizContext } from "../context/context"
import { NoteAdaptor } from "../features/note/components/organism/note-adaptor"
import { DefaultNoteCreatorParams } from "../features/note/components/organism/note-creator.types"

type Props = {
    basedFilePath: Path,
    defaultParams?: DefaultNoteCreatorParams,
    onSubmit: (value: AnyNote) => void,
    orbizSpace: OrbizSpace,
    // latestActiveOrbizFileStore: LatestActiveOrbizFileStore,
    activeOrbizFileHistoryStore: ActiveOrbizFileHistoryStore,
    commandMap: CommandMap,
    queryMap: QueryMap,
    orbizResolver: OrbizResolver,
    indexMap: IndexMap,
}

export function renderNoteAdaptorModal({
    basedFilePath,
    orbizSpace,
    orbizResolver,
    indexMap,
    commandMap,
    queryMap,
    activeOrbizFileHistoryStore,
    // latestActiveOrbizFileStore,
    defaultParams,
    onSubmit,
    onClose
}: ModalProps<Props>) {
    return (
        <OrbizContext
            orbizSpace={orbizSpace}
            indexMap={indexMap}
            commandMap={commandMap}
            queryMap={queryMap}
            orbizResolver={orbizResolver}
        >
            <NoteAdaptor
                basedFilePath={basedFilePath}
                defaultParams={defaultParams}
                onAdapted={async (note) => {
                    onSubmit(note);
                    activeOrbizFileHistoryStore.set(note.id);
                    // latestActiveOrbizFileStore.setActivePath(note.path.value);
                    await orbizSpace.openFile(note.path);
                    onClose();
                }}
            />
        </OrbizContext>
    )
}