import { useState } from "react";
import { PlainDateList } from "../../../../../_shared/plain-date-list.vo";
import { PlainDate } from "../../../../../_shared/plain-date.vo";
import { DRecordNoteIdsKey, dRecordNoteIdsKeys, DRecordNoteIdsRecord } from "../../../../../domain/note-sub/d-record";
import { DateInput } from "../../../../shared/components/atoms/date-input";
import { Divider } from "../../../../shared/components/atoms/divider";
import { HStack, VStack } from "../../../../shared/components/atoms/stack";
import { Text } from "../../../../shared/components/atoms/text";
import { Field } from "../../../../shared/components/molecules/field";
import { List } from "../../../../shared/components/molecules/list";
import { DRecordNoteIdsKeyMultiSelect } from "../../../d-record/components/molecules/d-record-note-ids-key-multi-select";
import { useAggregateDRecords } from "../../../d-record/hooks/query/use-aggregate-d-records";
import { NoteLink } from "../../../note/components/molecules/note-link";

export function DRecordsAggregated({ onOpened }: { onOpened?: () => void }) {
    const aggregate = useAggregateDRecords();

    const [noteIds, setNoteIds] = useState<DRecordNoteIdsRecord | undefined>(undefined);

    const [from, setFrom] = useState<PlainDate | null>(null);
    const [to, setTo] = useState<PlainDate | null>(null);

    const [dKeys, setDKeys] = useState<DRecordNoteIdsKey[]>([...dRecordNoteIdsKeys]);

    const handleFrom = (newFrom: PlainDate | null) => {
        setFrom(newFrom);
        if (newFrom && to) {
            const dateList = PlainDateList.fromBetween({
                from: newFrom,
                to,
                operator: "<=_x_<="
            })

            const noteIds = aggregate({
                dateList
            })

            setNoteIds(noteIds);
        } else {
            setNoteIds({});
        }
    }

    const handleTo = (newTo: PlainDate | null) => {
        setTo(newTo);
        if (newTo && from) {
            const dateList = PlainDateList.fromBetween({
                from,
                to: newTo,
                operator: "<=_x_<="
            })

            const noteIds = aggregate({
                dateList,
            })

            setNoteIds(noteIds);
        } else {
            setNoteIds({});
        }
    }

    return (
        <VStack>
            <HStack>
                <Text>from: </Text>
                <DateInput
                    value={from}
                    onChange={handleFrom}
                />
                <Text> 〜 </Text>
                <Text>to: </Text>
                <DateInput
                    value={to}
                    onChange={handleTo}
                />
            </HStack>

            <DRecordNoteIdsKeyMultiSelect
                dKeys={dKeys}
                onChange={setDKeys}
            />
            <Divider />

            {(noteIds && from && to) && <>
                <Text size="lg">
                    {from.toString("yyyy/MM/dd(JaE)")} ~ {to.toString("yyyy/MM/dd(JaE)")}
                </Text>
                {dRecordNoteIdsKeys.map(dKey => {
                    const ids = noteIds[dKey];
                    if (!ids) return null;
                    return <Field label={dKey} key={dKey}>
                        <List
                            list={ids.toArray()}
                            renderNode={id => {
                                return <NoteLink noteId={id} onOpened={onOpened} />
                            }}
                        />
                    </Field>
                })}
            </>}
        </VStack>
    )
}