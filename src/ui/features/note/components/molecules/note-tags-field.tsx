import { UiUtilsFacades } from "../../../../../_shared/ui-utils-facades";
import { AnyNote } from "../../../../../domain/note";
import { Icon } from "../../../../shared/components/atoms/icon";
import { Pill } from "../../../../shared/components/atoms/pill";
import { HStack } from "../../../../shared/components/atoms/stack";
import { useNoteTags } from "../../hooks/reactive/use-note-tags";

type Props = {
    note: AnyNote
}

export function NoteTagsField({ note }: Props) {
    const tags = useNoteTags(note);

    return <HStack gap={0.5} wrap>
        <Icon
            name="tag"
        />
        {tags && tags.toStringArray().map((tag) => (
            <Pill
                key={tag}
                label={tag}
                variant="accent"
                onClick={() => {
                    // TODO: クリックしたタグのNoteSearcherModalを開く.
                    UiUtilsFacades.alert("未実装");
                }}
            />
        ))}
    </HStack>
}