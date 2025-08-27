"use client";

import { Tabs, Tab } from "react-bootstrap";
import { ReactNode } from "react";

interface TabConfig {
  key: string;
  label: string;
  data: Array<Record<string, any>>;
}

interface ReusableTabbedTableProps {
  tabs: TabConfig[];
  defaultActiveKey?: string;
  renderTable: (props: { data: unknown[] }) => ReactNode;
}

export default function ReusableTabbedTable({
                                              tabs,
                                              defaultActiveKey,
                                              renderTable,
}: ReusableTabbedTableProps) {
  const activeKey = defaultActiveKey || tabs[0]?.key;

  return (
    <Tabs defaultActiveKey={activeKey}>
      {tabs.map((tab) => (
        <Tab
          key={tab.key}
          eventKey={tab.key}
          title={`${tab.label} (${tab.data.length})`}
        >
          <div className="pt-3">
            {renderTable({ data: tab.data })}
          </div>
        </Tab>
      ))}
    </Tabs>
  );
}
