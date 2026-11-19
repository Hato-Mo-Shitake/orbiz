import { useState } from "react";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { AnyNote, NoteName } from "../../../../../domain/note";
import { Select } from "../../../../shared/components/atoms/select";
import { HStack } from "../../../../shared/components/atoms/stack";
import { TextInput } from "../../../../shared/components/atoms/text-input";
import { Field } from "../../../../shared/components/molecules/field";
import { labelWithChanged } from "../../../../shared/components/molecules/label-with-changed";

export function NoteNameInput({
    originalNote, contextNameOptions, name, onChange
}: {
    originalNote?: AnyNote,
    name?: NoteName,
    contextNameOptions?: readonly string[],
    onChange: (name?: NoteName) => unknown,
}) {

    const [coreName, setCoreName] = useState(name?.coreName ?? "");
    const [contextName, setContextName] = useState(name?.contextName ?? "");

    const originalName = originalNote?.name;
    const isNotChanged = (originalName === undefined && name === undefined)
        || (originalName && name && originalName.equals(name));

    const handleCoreName = (newCoreName: string) => {
        try {
            setCoreName(contextName);
            if (contextName === "") {
                const noteName = NoteName.from(newCoreName);
                onChange(noteName)
            } else {
                const noteName = NoteName.from(`${newCoreName}@${contextName}`);
                onChange(noteName)
            }
        } catch (e) {
            UiUtilsFacades.alertError(e);
            setCoreName("");
            onChange(undefined);
        }
    }
    const handleContextName = (newContextName: string) => {
        try {
            setContextName(newContextName);
            if (newContextName === "") {
                const noteName = NoteName.from(coreName);
                onChange(noteName)
            } else {
                const noteName = NoteName.from(`${coreName}@${newContextName}`);
                onChange(noteName)
            }
        } catch (e) {
            UiUtilsFacades.alertError(e);
            setContextName("");
            onChange(undefined);
        }
    }

    return <Field label={labelWithChanged("name", !isNotChanged)}>
        <HStack>
            <TextInput
                value={coreName}
                onChange={handleCoreName}
            />
            {" @ "}
            <Select
                options={["", ...(contextNameOptions || [])]}
                value={contextName}
                onChange={handleContextName}
            />
        </HStack>
    </Field>
}