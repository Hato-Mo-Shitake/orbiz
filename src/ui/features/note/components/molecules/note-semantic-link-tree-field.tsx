import { useState } from "react";
import { AnyNoteSemanticOutlinksKey, anyNoteSemanticOutlinksKeys, NoteId } from "../../../../../domain/note";
import { Button } from "../../../../shared/components/atoms/button";
import { Icon } from "../../../../shared/components/atoms/icon";
import { HStack } from "../../../../shared/components/atoms/stack";
import { Text } from "../../../../shared/components/atoms/text";
import { Field } from "../../../../shared/components/molecules/field";
import { SegmentedControl } from "../../../../shared/components/molecules/segmented-control";
import { TreeList } from "../../../../shared/components/molecules/tree-list";
import { useNoteSemanticLinkTree } from "../../hooks/reactive/use-note-semantic-link-tree";
import { useFilterNoteTree } from "../../hooks/use-filter-note-tree";
import { useFilterNotes } from "../../hooks/use-filter-notes";
import { noteSemanticLinkLabelMap } from "../note.const";
import { NoteLink } from "./note-link";
import { NoteList } from "./note-list";

type Props = {
    noteId: NoteId,
    // linkKey: AnyNoteSemanticOutlinksKey,
    // direction: "outlink" | "inlink"
}

export function NoteSemanticLinkTreeField({
    noteId
}: Props) {
    const [linkKey, setLinkKey] = useState<AnyNoteSemanticOutlinksKey>("belongsTo");
    const [direction, setDirection] = useState<"inlink" | "outlink">("inlink");

    const [displayType, setDisplayType] = useState<string>("tree");

    const originalNoteTree = useNoteSemanticLinkTree(noteId, linkKey, direction);

    const filterTree = useFilterNoteTree(originalNoteTree);
    const filteredTree = filterTree.filteredNoteTree;
    const handleTree = filterTree.openModalAndHandleFilter;

    const originalNotes = originalNoteTree?.getReachableNeighbors();
    const filterList = useFilterNotes(originalNotes);
    const filteredList = filterList.filteredNotes;
    const handleList = filterList.openModalAndHandleFilter;

    const handleFilter = async () => {
        if (displayType === "tree") {
            await handleTree();
        } else if (displayType === "list") {
            await handleList();
        }
    }

    const tree = () => {
        if (!filteredTree) return null;
        return filteredTree.value.neighbors?.map(node => {
            return <TreeList
                key={node.node.id.value}
                root={node}
                renderNode={note => {
                    return <NoteLink
                        noteId={note.id}
                    />
                }}
                style={{ "marginTop": 0, "marginBottom": "0.5rem", "marginLeft": "0.5rem", "paddingLeft": "1rem" }}
            />
        })
    }
    const list = () => {
        if (!filteredList) return null;
        return <NoteList
            items={filteredList.value}
            render={note => <NoteLink noteId={note.id} />}
            style={{ "marginTop": 0, "marginBottom": "0.5rem", "marginLeft": "0.5rem", "paddingLeft": "1rem" }}
        />
    }

    return <>
        <Field label={<HStack><Icon name="trees" /><Text weight="bold" size="h1">Link</Text></HStack>}>
            <SegmentedControl
                options={anyNoteSemanticOutlinksKeys.map(key => ({ label: noteSemanticLinkLabelMap[direction][key], value: key }))}
                value={linkKey}
                onChange={(key) => setLinkKey(key as AnyNoteSemanticOutlinksKey)}
            />
            <SegmentedControl
                options={["inlink", "outlink"].map(key => ({ label: key, value: key }))}
                value={direction}
                onChange={(direction) => setDirection(direction as "inlink" | "outlink")}
            />
            <Field label={
                <HStack>
                    <Text weight="bold">
                        {noteSemanticLinkLabelMap[direction][linkKey]}
                    </Text>
                    <Button onClick={handleFilter}>filter</Button>
                    <SegmentedControl
                        options={["tree", "list"].map(v => ({ label: v, value: v }))}
                        value={displayType}
                        onChange={setDisplayType}
                    />
                </HStack>
            }>
                {displayType === "tree" && tree()}
                {displayType === "list" && list()}
            </Field>
        </Field>
    </>
}