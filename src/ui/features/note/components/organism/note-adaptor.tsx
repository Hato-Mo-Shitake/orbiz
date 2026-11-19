import { useState } from "react";
import { Path } from "../../../../../_shared/path.vo";
import { AnyNote } from "../../../../../domain/note";
import { Header } from "../../../../shared/components/atoms/header";
import { Text } from "../../../../shared/components/atoms/text";
import { useAdaptFileToNote } from "../../hooks/command/use-adapt-file-to-note";
import { CreateNoteForm } from "../molecules/create-note-form";
import { DefaultNoteCreatorParams } from "./note-creator.types";

type Props = {
    basedFilePath: Path,
    defaultParams?: DefaultNoteCreatorParams,
    onAdapted?: (note: AnyNote) => unknown;
}

export function NoteAdaptor({
    basedFilePath,
    defaultParams,
    onAdapted
}: Props) {
    const [isProcessing, setIsProcessing] = useState(false);
    const adapt = useAdaptFileToNote({ onAdapted, setIsProcessing });

    return <>
        <Text>
            file path to adapt: {basedFilePath.value}
        </Text>
        <Header level={2}>Create Note</Header>
        <CreateNoteForm
            onCreate={async (request) => {
                await adapt({
                    basedFilePath,
                    noteParams: request,
                });
            }}
            isProcessing={isProcessing}
            defaultParams={defaultParams}
        />
    </>

}