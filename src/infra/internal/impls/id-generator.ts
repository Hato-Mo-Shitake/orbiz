import { customAlphabet } from "nanoid";
import { IdGenerator } from "../../../_shared/utils-facades.types";

export class IdGeneratorImpl implements IdGenerator {
    generate(): string {
        // return v4();
        const generateId = customAlphabet(
            "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
            12
        );

        return generateId();
    }
}