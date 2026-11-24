import { dateFormatList, dateTimeFormatList } from "./type.const";

export type Listener = () => void;
export type Unsubscribe = () => void;

export type Commit = () => void;
export type AsyncCommit = () => Promise<void>;

export type Frontmatter = Record<string, string | number | boolean | string[] | null>;

export type ReadonlyTreeNode<T> = Readonly<{
    node: T
    neighbors?: TreeNode<T>[]
}>
export type TreeNode<T> = {
    node: T
    neighbors?: TreeNode<T>[]
}

export type PlainYMD = {
    y: number,
    m: number,
    d: number
}

export type DateFormat = typeof dateFormatList[number];
export type DateTimeFormat = typeof dateTimeFormatList[number];

export type TimeZone = "UTC" | "LOCAL";

export type WeekDay = "Sun" | "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat";
