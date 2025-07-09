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
    <div className="position-relative">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <div className="flex-grow-1">
          <Tabs defaultActiveKey={activeKey} className="mb-0">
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
        </div>
      </div>
    </div>
  );
}
