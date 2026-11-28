import { useState } from "react";
import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { AnyNote } from "../../../../../domain/note";
import { Select } from "../../../../shared/components/atoms/select";
import { VStack } from "../../../../shared/components/atoms/stack";
import { TextInput } from "../../../../shared/components/atoms/text-input";
import { Field } from "../../../../shared/components/molecules/field";
import { labelWithChanged } from "../../../../shared/components/molecules/label-with-changed";

export function NoteNameInput({
    originalNote, contextNameOptions, name, onChange
}: {
    originalNote?: AnyNote,
    name: string,
    contextNameOptions?: readonly string[],
    onChange: (name: string) => unknown,
}) {
    const atIndex = name.indexOf("@");
    const iniCoreName = atIndex == -1 ? name : name.slice(0, atIndex);
    const iniContextName = atIndex == -1 ? "" : name?.slice(atIndex + 1);
    const [coreName, setCoreName] = useState(iniCoreName);
    const [contextName, setContextName] = useState(iniContextName);

    const originalName = originalNote?.name.value ?? "";
    const isChanged = originalName
        ? (originalName !== name)
        : false;

    const handleCoreName = (newCoreName: string) => {
        try {
            setCoreName(newCoreName);
            if (contextName === "") {
                onChange(newCoreName)
            } else {
                onChange(`${newCoreName}@${contextName}`)
            }
        } catch (e) {
            UiUtilsFacades.alertError(e);
            setCoreName("");
            onChange("");
        }
    }
    const handleContextName = (newContextName: string) => {
        try {
            setContextName(newContextName);
            if (newContextName === "") {
                onChange(coreName)
            } else {
                onChange(`${coreName}@${newContextName}`)
            }
        } catch (e) {
            UiUtilsFacades.alertError(e);
            setContextName("");
            onChange("");
        }
    }

    return <Field label={labelWithChanged("name", isChanged)} fullWidth>
        <VStack fullWidth>
            <TextInput
                value={coreName}
                onChange={handleCoreName}
            />
            {"@"}
            <Select
                options={["", ...(contextNameOptions ?? [])]}
                value={contextName}
                onChange={handleContextName}
            />
        </VStack>
    </Field>
}