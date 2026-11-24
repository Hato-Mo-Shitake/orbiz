import { DateFormat, DateTimeFormat } from "./types";

export const dateFormatList = [
    "yyyy-MM-dd",
    "yyyyMMdd",
    "yyyy/MM/dd",
    "yyyy-MM-dd_EEE",
    "yyyy/MM/dd(JaE)",
    "yyyy-MM",
    "yyyy",
    "MM",
] as const;

export const dateTimeFormatList = [
    "yyyy-MM-dd'T'HH:mm:ss",
    "yyyy-MM-dd'T'HH:mm",
    "yyyy-MM-dd'T'HH:mm(JaE)",
] as const;

export function isDateTimeFormat(format: DateTimeFormat | DateFormat): format is DateTimeFormat {
    return dateTimeFormatList.includes(format as DateTimeFormat);
}
export function isDateFormat(format: DateTimeFormat | DateFormat): format is DateFormat {
    return dateFormatList.includes(format as DateFormat);
}