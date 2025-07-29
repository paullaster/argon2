import { Advance, AdvanceTypeKey } from "../../types/advance";
import { formatDateToLcateDateString } from "../../utils/dateFormats";
import { findObjectFromArray, formatCurrency } from "../../utils/helpers";

interface ColumnOptions {
  currentTab?: string;
  currencies?: Record<string, any>[];
  imprestTypes?: Record<string, any>[];
  getTypeIcon?: (type: string, ...args: any) => string;
  isCollapsed?: boolean;
}

export const GetColumnByType = (
  type: AdvanceTypeKey,
  cb: (data: Advance | null, ...args: any) => void,
  options: ColumnOptions = {}
) => {
  const {
    currencies = [],
    imprestTypes = [],
    getTypeIcon = () => "",
    isCollapsed = true,
  } = options;

  const issuedStatus = [
    "Accounted",
    "Settled",
    "Posted",
    "Pending Liquidation",
    "Pending_x0020_Liquidation",
    "Liquidation Rejected",
    "Liquidation_x0020_Rejected",
    "Reversed",
  ];

  const salaryColumns = [
    {
      name: "Advance No",
      selector: (row: Advance) => row.no,
      sortable: true,
      cell: (row: Advance) => (
        <span
          className="text-blue text-decoration-underline cursor-pointer"
          onClick={() => cb(row)}
        >
          {row.no}
        </span>
      ),
    },
    {
      name: "Type",
      selector: (row: Advance) =>
        row.advanceType || row.imprestType || "Unknown",
      sortable: true,
      cell: () => (
        <div className="d-flex align-items-center gap-2">
          <div
            className="bg-primary-subtle rounded d-flex justify-content-center align-items-center"
            style={{ width: 32, height: 32 }}
          >
            <i className={`${getTypeIcon(type)} text-primary`} />
          </div>
          <span>{type}</span>
        </div>
      ),
    },
    {
      name: "Status",
      selector: (row: Advance) => row.status,
      sortable: true,
      cell: (row: Advance) => {
        const badgeMap = {
          Open: "badge bg-info-subtle text-info",
          Released: "badge bg-success-subtle text-success",
          "Pending Approval": "badge bg-warning-subtle text-warning",
        };
        const iconMap = {
          Open: "fas fa-folder-open me-1",
          Released: "fas fa-check-circle me-1",
          "Pending Approval": "fas fa-clock me-1",
        };
        return (
          <span className={badgeMap[row.status]}>
            <i className={iconMap[row.status]} /> {row.status}
          </span>
        );
      },
    },
    {
      name: "Amount",
      selector: (row: Advance) =>
        `${formatCurrency(row.applicationAmount, row.currencyCode)}`,
      sortable: true,
    },
    {
      name: "Application Date",
      selector: (row: Advance) =>
        formatDateToLcateDateString(row.applicationDate),
      sortable: true,
    },
  ];

  if (isCollapsed) {
    salaryColumns.push(
      {
        name: "Disbursement Date",
        selector: (row: Advance) =>
          formatDateToLcateDateString(row.preferredDisbursementDate),
        sortable: true,
      },
      {
        selector: (row: Advance) => row.disbursed ? "Yes" : "No",
        name: "Disbursed",
        sortable: true,
        cell: (row: Advance) => (
          <span
            className={`badge ${row.disbursed
              ? "bg-success-subtle text-success"
              : "bg-secondary-subtle text-muted"
              }`}
          >
            {row.disbursed ? "Yes" : "No"}
          </span>
        )
      }
    );
  }

  salaryColumns.push({
    selector: (row: Advance) => row.status,
    name: "Actions",
    sortable: false,
    cell: (row: Advance) => (
      <div className="d-flex gap-2">
        {row.status === "Open" && (
          <button
            className="text-primary border-0 bg-transparent"
            onClick={() => cb(row)}
            title="Edit"
          >
            <i className="las la-pen fs-18" />
          </button>
        )}
        <button
          className="text-success border-0 bg-transparent"
          onClick={() => cb(row)}
          title="View"
        >
          <i className="las la-eye fs-18" />
        </button>
      </div>
    )
  });

  const otherColumns = [
    {
      name: "Advance No",
      selector: (row: Advance) => row.no,
      cell: (row: Advance) => (
        <span
          className="text-blue text-decoration-underline cursor-pointer"
          onClick={() => cb(row)}
        >
          {row.no}
        </span>
      ),
      sortable: true,
      style: { minWidth: "150px" },
    },
    {
      name: "Type",
      selector: (row: Advance) => row.advanceType,
      sortable: true,
      cell: (row: Advance) => (
        <div className="d-flex align-items-center gap-2">
          <div
            className="bg-primary-subtle rounded d-flex justify-content-center align-items-center"
            style={{ width: 32, height: 32 }}
          >
            <i
              className={`${getTypeIcon(type, row.imprestType)} text-primary`}
            />
          </div>
          <span>
            {
              findObjectFromArray(imprestTypes, "code", row.imprestType)
                ?.description as string
            }
          </span>
        </div>
      ),
    },
    {
      name: "Status",
      selector: (row: Advance) => row.status,
      sortable: true,
      cell: (row: Advance) => {
        const badgeMap = {
          Open: "badge bg-info-subtle text-info",
          Released: "badge bg-success-subtle text-success",
          "Pending Approval": "badge bg-warning-subtle text-warning",
        };
        const iconMap = {
          Open: "fas fa-folder-open me-1",
          Released: "fas fa-check-circle me-1",
          "Pending Approval": "fas fa-clock me-1",
        };
        return (
          <span className={badgeMap[row.status]}>
            <i className={iconMap[row.status]} /> {row.status}
          </span>
        );
      },
    },
    {
      name: "Amount",
      selector: (row: Advance) =>
        `${findObjectFromArray(currencies, "code", row.currencyCode)
          ?.description || "KES"
        } ${row.totalAmount.toLocaleString()}`,
      sortable: true,
    },
    {
      name: "Application Date",
      selector: (row: Advance) => formatDateToLcateDateString(row.postingDate),
      sortable: true,
    },
    {
      name: "Settled",
      selector: (row: Advance) =>
        issuedStatus.includes(row.imprestStatus) ? "Yes" : "No",
      sortable: true,
      cell: (row: Advance) => (
        <span
          className={`badge ${issuedStatus.includes(row.imprestStatus)
            ? "bg-success-subtle text-success"
            : "bg-secondary-subtle text-muted"
            }`}
        >
          {issuedStatus.includes(row.imprestStatus) ? "Yes" : "No"}
        </span>
      ),
    },
    {
      name: "Actions",
      cell: (row: Advance) => (
        <div className="d-flex gap-2">
          {["Draft"].includes(row.imprestStatus) && (
            <button
              className="text-primary border-0 bg-transparent"
              onClick={() => cb(row)}
              title="Edit"
            >
              <i className="las la-pen fs-18" />
            </button>
          )}
          {(row.imprestStatus === "Issued" ||
            row.imprestStatus === "Accounted") && (
              <button
                className="text-danger border-0 bg-transparent"
                onClick={() => cb(row, "isSettlement")}
                title="Settle"
              >
                <i className="las la-wallet fs-18" /> Settle
              </button>
            )}
          {(["Liquidation_x0020_Rejected", "Liquidation Rejected"].includes(row.imprestStatus)) && (
            <button
              className="text-info border-0 bg-transparent"
              onClick={() => cb(row, "re-open-rejected-settlement")}
              title="Reopen Settlement"
            >
              <i className="las la-undo fs-18" /> Re-Open
            </button>
          )}
          {(["Rejected"].includes(row.imprestStatus)) && (
            <button
              className="text-info border-0 bg-transparent"
              onClick={() => cb(row, "re-open-rejected-imprest-document")}
              title="Reopen Imprest Document"
            >
              <i className="las la-undo fs-18" /> Re-Open
            </button>
          )}
          <button
            className="text-success border-0 bg-transparent"
            onClick={() => cb(row)}
            title="View"
          >
            <i className="las la-eye fs-18" />
          </button>
        </div>
      ),
    },
  ];

  return type === "Salary" ? salaryColumns : otherColumns;
};
