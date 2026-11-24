import { DRecordNoteIdsKey, dRecordNoteIdsKeys } from "../../../../../domain/note-sub/d-record";
import { MultiSegmentedControl } from "../../../../shared/components/molecules/multi-segmented-control";

type Props = {
    dKeys: DRecordNoteIdsKey[];
    onChange: (kinds: DRecordNoteIdsKey[]) => void;
};

export const DRecordNoteIdsKeyMultiSelect = ({
    dKeys,
    onChange,
}: Props) => {
    const dKeyOptions = [...dRecordNoteIdsKeys];

    return (
        <MultiSegmentedControl
            options={dKeyOptions}
            values={dKeys}
            onChange={v => onChange(v as DRecordNoteIdsKey[])}
        />
    )
}