import { DateTime } from "../../../../../_shared/date-time.vo"
import { equalsDateTime } from "../../../../../_shared/utils"
import { AnyNote, AnyNoteDateKey, AnyNoteDS, AnyNoteSemanticDateRecord, NoteKind, noteSemanticDateKeysMap } from "../../../../../domain/note"
import { DatetimeInput } from "../../../../shared/components/atoms/datetime-input"
import { Field } from "../../../../shared/components/molecules/field"
import { labelWithChanged } from "../../../../shared/components/molecules/label-with-changed"

type Props = {
    noteKind: NoteKind,
    originalNote?: AnyNote,
    dates?: AnyNoteSemanticDateRecord
    onChange: (dates: AnyNoteSemanticDateRecord) => void,
}

export const NoteSemanticDatesInput = ({
    noteKind,
    originalNote,
    dates,
    onChange,
}: Props) => {
    const originalDates: AnyNoteSemanticDateRecord = originalNote
        ? AnyNoteDS.extractNoteDateRecord(originalNote)
        : {
            "startedAt": undefined,
            "dueAt": undefined,
            "resolvedAt": undefined,
        };

    const datesKeys = noteSemanticDateKeysMap[noteKind];

    const updateDate = (dateKey: AnyNoteDateKey, value: DateTime | null) => {
        if (dates) {
            onChange({
                ...dates,
                [dateKey]: value,
            });
        } else {
            onChange({
                "startedAt": undefined,
                "dueAt": undefined,
                "resolvedAt": undefined,
                [dateKey]: value,
            });
        }
    };

    const isStartedAtChanged = !equalsDateTime(originalDates.startedAt, dates?.startedAt);
    const isDueAtChanged = !equalsDateTime(originalDates.dueAt, dates?.dueAt);
    const isResolvedAtChanged = !equalsDateTime(originalDates.resolvedAt, dates?.resolvedAt);

    if (datesKeys.length === 0
        || (datesKeys.length == 1 && datesKeys[0] === "resolvedAt")
    ) {
        return null;
    }
    return (<>
        <Field label="semantic dates" labelSize="lg">
            {datesKeys.includes("startedAt") &&
                <Field label={labelWithChanged("startedAt", isStartedAtChanged)}>
                    <DatetimeInput
                        value={dates?.startedAt ?? originalDates.startedAt ?? null}
                        onChange={(value) => updateDate("startedAt", value)}
                        enableModeSwitch
                        defaultMode="date"
                    />
                </Field>
            }
            {datesKeys.includes("dueAt") &&
                <Field label={labelWithChanged("dueAt", isDueAtChanged)}>
                    <DatetimeInput
                        value={dates?.dueAt ?? originalDates.dueAt ?? null}
                        onChange={(value) => updateDate("dueAt", value)}
                        enableModeSwitch
                        defaultMode="date"
                    />
                </Field>
            }
            {datesKeys.includes("resolvedAt") && originalNote !== undefined &&
                <Field label={labelWithChanged("dueAt", isResolvedAtChanged)}>
                    <DatetimeInput
                        value={dates?.resolvedAt ?? originalDates.resolvedAt ?? null}
                        onChange={(value) => updateDate("resolvedAt", value)}
                        enableModeSwitch
                        defaultMode="date"
                    />
                </Field>
            }
        </Field>
    </>)
}