
import { CSSProperties, ReactNode, useState } from "react";

type Props = {
    tabs: Record<string, ReactNode>;
    defaultTab?: string;
};

export const Tabs = ({ tabs, defaultTab }: Props) => {
    const labels = Object.keys(tabs);

    const [activeTab, setActiveTab] = useState(
        defaultTab && defaultTab in tabs
            ? defaultTab
            : labels[0]
    );

    if (labels.length === 0) return null;

    const styles = {
        root: {
            width: "100%",
        },
        header: {
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            borderBottom: "1px solid var(--background-modifier-border)",
        },
        tab: {
            border: "none",
            background: "transparent",
            padding: "8px 12px",
            cursor: "pointer",
            color: "var(--text-muted)",
            borderBottom: "2px solid transparent",
        },
        activeTab: {
            color: "var(--text-accent)",
            fontWeight: "bold",
            borderBottom: "2px solid var(--interactive-accent)",
        },
        content: {
            padding: "12px 0",
        },
    } satisfies Record<string, CSSProperties>;

    return (
        <div style={styles.root}>
            <div style={styles.header}>
                {labels.map((label) => {
                    const isActive = activeTab === label;

                    return (
                        <button
                            key={label}
                            style={{
                                ...styles.tab,
                                ...(isActive ? styles.activeTab : {}),
                            }}
                            onClick={() => setActiveTab(label)}
                        >
                            {label}
                        </button>
                    );
                })}
            </div>

            <div style={styles.content}>
                {activeTab ? tabs[activeTab] : "Not found tab"}
            </div>
        </div>
    );
};
