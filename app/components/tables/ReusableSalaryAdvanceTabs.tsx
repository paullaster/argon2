"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Tabs, Tab } from "react-bootstrap";
import SkeletonDataTable from "../tables/SkeletonDataTable";
import AdvanceRequestAction from "../advances/AdvanceRequestAction";
import { Advance, AdvanceTypeKey } from "../../types/advance";
import { usePathname } from "next/navigation";
import { GetColumnByType } from "../advances/AdvanceTableColumns";
import { useAdvance } from "../../context/AdvanceContext";
import { useMySetups } from "../../context/SetupContext";
import { decodeValue, suggestImprestType } from "../../utils/helpers";
import { useSidebarContext } from "../../context/SidebarContext";

interface Props {
  data: Advance[];
  selectedAdvance?: Advance;
  loading: boolean;
  initialTab?: string;
  refetch: (updatedStatus?: string) => void;
  setSelectedRowHandler: (advance: Advance | null) => void;
}

interface TabDefinition {
  key: string;
  value: string;
}

interface StatusCounts {
  [key: string]: number;
  total: number;
}

const ADVANCE_TAB_DEFINITIONS: Record<AdvanceTypeKey, TabDefinition[]> = {
  Other: [
    { key: "open", value: "Open" },
    { key: "pending", value: "Pending" },
    { key: "rejected", value: "Rejected" },
    { key: "released", value: "Released" },
    { key: "issued", value: "Issued" },
    { key: "pendingVerification", value: "Pending Verification" },
    { key: "surrendered", value: "Surrendered" },
    { key: "surrenderRejected", value: "Surrender Rejected" },
    { key: "settled", value: "Settled" },
  ],
  Salary: [
    { key: "open", value: "Open" },
    { key: "pending", value: "Pending" },
    { key: "released", value: "Released" },
    { key: "disbursed", value: "Disbursed" },
  ],
};

const VALID_INITIAL_TABS = [
  "open",
  "pending",
  "released",
  "disbursed",
  "pendingVerification",
  "surrenderRejected",
  "surrendered",
  "partiallySettled",
  "Settled",
  "Accounted",
  "Rejected",
];

const TYPE_ICONS: Record<AdvanceTypeKey, any> = {
  Salary: "fa-solid fa-money-bill",
  Other: {
    TRAVEL: "fa-solid fa-plane",
    OPERATION: "fa-solid fa-gear",
  },
};

export default function ReusableSalaryAdvanceTabs({
  data,
  selectedAdvance,
  loading,
  initialTab,
  refetch,
  setSelectedRowHandler,
}: Props) {
  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const didSetInitialTab = useRef(false);
  const path = usePathname();
  const { actions } = useAdvance();
  const { dispatcher } = actions;
  const { imprestTypes, currencies, fetchSetups } = useMySetups();

  const isOtherAdvances = path.includes("otherAdvances");
  const advanceSet: AdvanceTypeKey = isOtherAdvances ? "Other" : "Salary";
  const eventKeys = ADVANCE_TAB_DEFINITIONS[advanceSet];
  const searchPlaceHolder = isOtherAdvances
    ? "Search advances..."
    : "Search salary advances...";

  const { isCollapsed } = useSidebarContext();

  const getTypeIcon = useCallback(
    (type: string, ...args: any) => {
      if (isOtherAdvances) {
        let passedImprestType = "";
        for (const prop in TYPE_ICONS.Other) {
          if (args.length && args[0].length) {
            const [value] = args;
            const type = suggestImprestType(prop, value);
            if (type) {
              passedImprestType = type;
            }
          }
        }
        return TYPE_ICONS.Other[passedImprestType] || "fa-solid fa-file-alt";
      }
      return TYPE_ICONS[type] || "fa-solid fa-file-alt";
    },
    [isOtherAdvances]
  );

  const columns = useMemo(
    () =>
      GetColumnByType(advanceSet, setSelectedRowHandler, {
        currentTab: activeTab,
        currencies,
        imprestTypes,
        getTypeIcon,
        isCollapsed,
      }),
    [
      advanceSet,
      setSelectedRowHandler,
      activeTab,
      getTypeIcon,
      imprestTypes,
      currencies,
      isCollapsed,
    ]
  );

  const filteredByStatus = useMemo(() => {
    const disbursed = data.filter((item) => item.disbursed === true);

    if (!isOtherAdvances) {
      const advanceByStatus = Map.groupBy(data, ({ status }) => status);

      const released = (advanceByStatus.get("Released") || []).filter(
        (item) => !item.disbursed
      );

      return {
        open: advanceByStatus.get("Open") || [],
        pending: advanceByStatus.get("Pending Approval") || [],
        released,
        settled: advanceByStatus.get("Settled") || [],
        rejected: advanceByStatus.get("Rejected") || [],
        surrenderRejected: advanceByStatus.get("Liquidation_x0020_Rejected") || advanceByStatus.get("Liquidation Rejected") || [],
        issued: advanceByStatus.get("Issued") || [],
        pendingVerification:
          advanceByStatus.get("Pending Liquidation") || [],
        surrendered: advanceByStatus.get("Surrendered") || [],
        disbursed,
      };
    }

    const advancesByImprestStatus = Map.groupBy(data, ({ imprestStatus }) =>
      decodeValue(imprestStatus)
    );

    return {
      open: advancesByImprestStatus.get("Draft") || [],
      pending: advancesByImprestStatus.get("Pending") || [],
      settled: advancesByImprestStatus.get("Settled") || [],
      rejected: advancesByImprestStatus.get("Rejected") || [],
      surrenderRejected:
        advancesByImprestStatus.get("Liquidation_x0020_Rejected") || advancesByImprestStatus.get("Liquidation Rejected") || [],
      issued: advancesByImprestStatus.get("Issued") || [],
      pendingVerification:
        advancesByImprestStatus.get("Pending Liquidation") || [],
      surrendered: advancesByImprestStatus.get("Accounted") || [],
      released: [
        ...(advancesByImprestStatus.get("Approved") || []),
        ...(advancesByImprestStatus.get("Posted") || []),
        ...(advancesByImprestStatus.get("Pending Liquidation") || advancesByImprestStatus.get("Pending_x0020_Liquidation") || []),
        // ...(advancesByImprestStatus.get("Liquidation Rejected") || []),
        ...(advancesByImprestStatus.get("Reversed") || []),
      ],
      disbursed,
    };
  }, [data, isOtherAdvances]);

  useEffect(() => {
    const statusCounts = Object.entries(filteredByStatus).reduce(
      (acc, [key, value]) => ({
        ...acc,
        [key]: value.length,
        total: acc.total + value.length,
      }),
      { total: 0 } as StatusCounts
    );

    if (statusCounts.total > 0) {
      dispatcher({
        type: "SET_ADVANCES_COUNTS",
        payload: statusCounts,
      });
    }
  }, [filteredByStatus, dispatcher]);

  useEffect(() => {
    if (
      !didSetInitialTab.current &&
      initialTab &&
      VALID_INITIAL_TABS.includes(initialTab)
    ) {
      setActiveTab(initialTab);
      didSetInitialTab.current = true;
    }
  }, [initialTab]);

  useEffect(() => {
    if (isOtherAdvances) {
      fetchSetups(["imprestTypes"]);
    }
  }, [isOtherAdvances, fetchSetups]);

  const handleTabSelect = (key: string | null) => setActiveTab(key || "open");
  const handleRefetch = (updatedStatus?: string) => {
    setSelectedRowHandler(selectedAdvance);
    refetch(updatedStatus);
  };

  return (
    <div>
      <Tabs activeKey={activeTab} onSelect={handleTabSelect}>
        {eventKeys.map(({ key, value }) => (
          <Tab
            eventKey={key}
            key={key}
            title={`${value} (${filteredByStatus[key]?.length || 0})`}
          >
            <div className="pt-3">
              <SkeletonDataTable
                columns={columns}
                data={filteredByStatus[key] || []}
                searchPlaceholder={searchPlaceHolder}
                loading={loading}
              />
            </div>
          </Tab>
        ))}
      </Tabs>

      <AdvanceRequestAction
        advance={selectedAdvance}
        refetch={handleRefetch}
        setSelectedRowHandlerCallback={setSelectedRowHandler}
        onCloseView={() => setSelectedRowHandler(null)}
      />
    </div>
  );
}
