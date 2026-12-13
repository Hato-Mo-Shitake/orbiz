import { useEffect, useState } from "react";
import { isDateTimeFormat } from "../../../../../_shared/type.const";
import { DateFormat, DateTimeFormat } from "../../../../../_shared/types";
import { DRecordSrc } from "../../../../../app/orbiz-resolver.types";
import { DRecord, DRecordDS } from "../../../../../domain/note-sub/d-record";
import { useOrbizSpace } from "../../../../context/use-context";
import { useOpenBooleanInputModal } from "../../../../modal/boolean-input-modal";
import { Text } from "../../../../shared/components/atoms/text";
import { FileLink } from "../../../app/components/molecules/file-link";
import { useCreateDRecord } from "../../hooks/command/use-create-d-record";
import { useFindDRecord } from "../../hooks/query/use-get-d-record";

type Props = {
    src: DRecordSrc,
    format?: DateTimeFormat | DateFormat,
    onOpened?: (path: string) => void;
    variant?: "default" | "accent"
}

export const DRecordLink = ({ src, format = "yyyy/MM/dd(JaE)", onOpened, variant = "default" }: Props) => {
    const find = useFindDRecord();
    const [dRecord, setDRecord] = useState<DRecord | undefined>(undefined);
    const openBool = useOpenBooleanInputModal();
    const space = useOrbizSpace();

    useEffect(() => {
        setDRecord(find(src));
    }, [src])

    const createDRecord = useCreateDRecord();

    const handelCreate = async () => {
        const dRecord = find(src);
        if (dRecord) {
            setDRecord(dRecord);
            return;
        }

        const ok = await openBool("d-record is not found. create new?");
        if (ok) {
            const dRecord = await createDRecord(src);
            setDRecord(dRecord ?? undefined);
            if (dRecord) await space.openFile(dRecord?.path.toPath())
        }
    }

    if (dRecord) {
        const pd = dRecord.plainDate;
        const linkVariant = variant == "accent" ? (() => {
            if (pd.isAfterToday()) return "normal";
            if (pd.isToday()) return "warning";
            return "error";
        })() : "link";
        return <FileLink
            label={
                isDateTimeFormat(format)
                    ? DRecordDS.toDateTime(src).toString(format)
                    : dRecord.id.toString(format)
            }
            path={dRecord.path.value}
            onOpened={onOpened}
            variant={linkVariant}
        />
    } else {
        return <Text variant="normal" onClick={handelCreate}>
            {isDateTimeFormat(format)
                ? DRecordDS.toDateTime(src).toString(format)
                : DRecordDS.toPlainDate(src).toString(format)}
        </Text>
    }
}