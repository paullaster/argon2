"use client";

import { JSX, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import Select from "react-select";
import { useMySetups } from "@/app/context/SetupContext";
import {
  createResource,
  patchResource,
  deleteResource,
} from "@/app/lib/api/http";
import SkeletonDataTable from "@/app/components/tables/SkeletonDataTable";
import { Pencil, Trash } from "lucide-react";
interface ClaimLinesFormProps {
  claimNo: string;
  existingLines: any[];
  loading: boolean;
  refetchClaimData: () => void;
  status?: string;
}

type Column = {
  name: string;
  selector?: (row: any) => any;
  cell?: (row: any) => JSX.Element | string;
  sortable?: boolean;
  style?: React.CSSProperties;
};

export default function ClaimLinesForm({
  claimNo,
  existingLines,
  loading,
  refetchClaimData,
  status,
}: ClaimLinesFormProps) {
  const [expenseCode, setExpenseCode] = useState<string | null>(null);
  const [amount, setAmount] = useState<number | string>("");
  const [lineDescription, setLineDescription] = useState("");
  const [attachment, setAttachment] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isFileLoading, setIsFileLoading] = useState(false);
  const isEditable = !status || status.toLowerCase() === "open";
  const [editingLine, setEditingLine] = useState<any | null>(null);

  const { expenseCodes, fetchSetups } = useMySetups();

  function decodeDocumentType(value: string): string {
    return value.replace(/_x0020_/g, " ");
  }

  useEffect(() => {
    fetchSetups(["expenseCodes"]);
  }, [fetchSetups]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsFileLoading(true);

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result?.toString().split(",")[1];
      setAttachment(base64 || null);
      setIsFileLoading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!expenseCode || !amount) {
      return Swal.fire("Missing Info", "Fill all required fields", "warning");
    }

    if (isFileLoading) {
      return Swal.fire("Please wait", "File is still uploading...", "info");
    }

    setSubmitting(true);

    try {
      let res;
      let documentType = editingLine?.documentType;

      const basePayload = {
        documentNo: claimNo,
        expenseCode,
        amount: Number(amount),
        description: lineDescription || "",
        base64Attachment: attachment || "",
      };

      if (editingLine?.lineNo) {
        // 🛠 PATCH existing line
        res = await patchResource("advanceClaimsLines", {
          primaryKey: ["documentNo", "documentType", "lineNo"],
          data: {
            ...basePayload,
            documentType: decodeDocumentType(editingLine.documentType),
            lineNo: editingLine.lineNo,
          },
        });
      } else {
        // ➕ POST new line
        res = await createResource("advanceClaimsLines", { data: basePayload });

        if (res?.documentType) {
          documentType = res.documentType; // capture documentType from response
        }
      }

      if (res?.error) throw new Error(res.error.message || "Unknown error");

      Swal.fire(
        "Success",
        editingLine
          ? "Claim line updated successfully."
          : "Claim line added successfully.",
        "success"
      );

      // Reset form
      setExpenseCode(null);
      setAmount("");
      setLineDescription("");
      setAttachment(null);
      setEditingLine(null);
      refetchClaimData();
    } catch (err: any) {
      Swal.fire("Error", err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const expenseOptions = expenseCodes.map((code) => ({
    value: code.code,
    label: code.description,
  }));

  useEffect(() => {
    if (editingLine) {
      setExpenseCode(editingLine.expenseCode || null);
      setAmount(editingLine.amount || "");
      setLineDescription(editingLine.description || "");
      setAttachment(editingLine.base64Attachment || null);
    }
  }, [editingLine]);

  const handleDelete = async (row: any) => {
    const confirm = await Swal.fire({
      title: "Delete Line?",
      text: "Are you sure you want to delete this line?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
    });

    if (confirm.isConfirmed) {
      try {
        const res = await deleteResource("advanceClaimsLines", {
          primaryKey: ["documentNo", "documentType", "lineNo"],
          data: {
            documentNo: row.documentNo,
            documentType: decodeDocumentType(row.documentType),
            lineNo: row.lineNo,
          },
        });

        if (res?.error) throw new Error(res.error.message || "Delete failed");

        Swal.fire("Deleted!", "The line has been deleted.", "success");
        refetchClaimData();
      } catch (err: any) {
        Swal.fire("Error", err.message, "error");
      }
    }
  };

  const columns = useMemo((): Column[] => {
    const baseColumns: Column[] = [
      {
        name: "Expense Code",
        selector: (row: any) => row.expenseCode || "-",
        sortable: true,
      },
      {
        name: "Amount",
        selector: (row: any) =>
          Number(row.amount).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }),
        sortable: true,
        style: { textAlign: "right" },
      },
      {
        name: "Description",
        selector: (row: any) => row.description || "-",
        sortable: false,
      },
      {
        name: "Attachment",
        cell: (row: any) =>
          row.base64Attachment ? (
            <span className="text-success d-block text-center">✓</span>
          ) : (
            <span className="text-muted d-block text-center">—</span>
          ),
        sortable: false,
      },
    ];
    if (isEditable) {
      baseColumns.push({
        name: "Actions",
        cell: (row: any) => (
          <div className="d-flex gap-2">
            <button
              className="btn btn-sm btn-light text-primary"
              onClick={() => setEditingLine(row)}
              title="Edit"
            >
              <Pencil size={16} />
            </button>
            <button
              className="btn btn-sm btn-light text-danger"
              onClick={() => handleDelete(row)}
              title="Delete"
            >
              <Trash size={16} />
            </button>
          </div>
        ),
        sortable: false,
        style: { minWidth: "100px" },
      });
    }

    return baseColumns;
  }, [isEditable]);

  return (
    <div>
      {isEditable && (
        <form onSubmit={handleSubmit}>
          <div className="row mb-3">
            <div className="col-md-6 mb-2 mb-md-0">
              <label className="form-label">Expense Code</label>
              <Select
                options={expenseOptions}
                value={expenseOptions.find((opt) => opt.value === expenseCode)}
                onChange={(selected) => setExpenseCode(selected?.value || null)}
                isClearable
                placeholder="Search or select expense code"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Amount</label>
              <input
                type="number"
                className="form-control"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">Description</label>
            <input
              type="text"
              className="form-control"
              value={lineDescription}
              onChange={(e) => setLineDescription(e.target.value)}
              placeholder="Optional line description"
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Attachment (optional)</label>
            <input
              type="file"
              accept="image/*,.pdf"
              className="form-control"
              onChange={handleFileChange}
            />
          </div>

          <button
            className="btn btn-success"
            type="submit"
            disabled={submitting || isFileLoading}
          >
            {submitting ? "Saving..." : "Add Claim Line"}
          </button>
        </form>
      )}

      <div className="mt-4">
        <SkeletonDataTable
          title="Claim Lines"
          columns={columns}
          data={existingLines}
          loading={loading}
          searchPlaceholder="Search claim lines..."
        />
      </div>
    </div>
  );
}
