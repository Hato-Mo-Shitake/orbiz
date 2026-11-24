import { useState } from "react";
import { PlainDateList } from "../../../../../_shared/plain-date-list.vo";
import { PlainDate } from "../../../../../_shared/plain-date.vo";
import { DateInput } from "../../../../shared/components/atoms/date-input";
import { Divider } from "../../../../shared/components/atoms/divider";
import { Header } from "../../../../shared/components/atoms/header";
import { MonthInput } from "../../../../shared/components/atoms/month-input";
import { HStack, VStack } from "../../../../shared/components/atoms/stack";
import { Text } from "../../../../shared/components/atoms/text";
import { Tabs } from "../../../../shared/components/layouts/tabs";
import { List } from "../../../../shared/components/molecules/list";
import { DRecordLink } from "../molecules/d-record-link";

type Props = {
    onDRecordOpened?: (path: string) => void,
    defaultTab?: "byWeek" | "byMonth",
    defaultWeekFrom?: PlainDate | null
    defaultMonth?: { y: number, m: number } | null
}
export function DRecordSearcher({ defaultTab, onDRecordOpened, defaultMonth, defaultWeekFrom }: Props) {
    return (<Tabs
        tabs={{
            "byMonth": <DRecordListByMonth
                defaultYm={defaultMonth}
                onDRecordOpened={onDRecordOpened}
            />,
            "byWeek": <DRecordListByWeek
                defaultFrom={defaultWeekFrom}
                onDRecordOpened={onDRecordOpened}
            />
        }}
        defaultTab={defaultTab}
    />)
}


type DRecordListByWeekProps = {
    defaultFrom?: PlainDate | null
    onDRecordOpened?: (path: string) => void,
}
function DRecordListByWeek({ defaultFrom, onDRecordOpened }: DRecordListByWeekProps) {
    const [from, setFrom] = useState<PlainDate | null>(defaultFrom ?? null);
    const [pdList, setPdList] = useState<PlainDateList | undefined>(() => {
        return defaultFrom ? PlainDateList.fromBetween({
            from: defaultFrom,
            to: defaultFrom.addWeek(),
            operator: "<=_x_<=",
        }) : undefined
    });

    const handleChange = (date: PlainDate | null) => {
        setFrom(date);
        if (date) {
            setPdList(
                PlainDateList.fromBetween({
                    from: date,
                    to: date.addWeek(),
                    operator: "<=_x_<=",
                })
            );
        }
    }

    return (<VStack>
        <Header level={2}>By Week</Header>
        <HStack>
            <Text weight="bold">From: </Text>
            <DateInput
                value={from}
                onChange={handleChange}
            />
        </HStack>

        <Divider />

        {pdList && <List
            list={pdList?.toArray()}
            renderNode={d => <DRecordLink src={d} onOpened={onDRecordOpened} />}
        />}
    </VStack>)

}

type DRecordListByMonthProps = {
    defaultYm?: { y: number, m: number } | null
    onDRecordOpened?: (path: string) => void,
}
function DRecordListByMonth({ defaultYm, onDRecordOpened }: DRecordListByMonthProps) {
    const [ym, setYm] = useState<string | null>(() => {
        return defaultYm ? `${defaultYm.y}-${defaultYm.m}` : null
    });
    const [pdList, setPdList] = useState<PlainDateList | undefined>(() => {
        return defaultYm ? PlainDateList.fromMonth(defaultYm) : undefined
    });
    const handleChange = (ym: string | null) => {
        setYm(ym);
        if (ym) {
            const match = ym.match(/^(\d+)-(\d+)$/);

            if (match) {
                const y = Number(match[1]);
                const m = Number(match[2]);
                setPdList(
                    PlainDateList.fromMonth({ y, m })
                );
            }
        }
    }

    return (<VStack>
        <Header level={2}>By Month</Header>
        <MonthInput
            value={ym}
            onChange={handleChange}
        />

        <Divider />

        {pdList && <List
            list={pdList.toArray()}
            renderNode={d => <DRecordLink src={d} onOpened={onDRecordOpened} />}
        />}
    </VStack>)
}