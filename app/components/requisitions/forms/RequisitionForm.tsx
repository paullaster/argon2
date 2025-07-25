"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { usePageLoader } from "@/app/context/PageLoaderContext";
import { useMySetups } from "@/app/context/SetupContext";
import { decodeValue, formatCurrency, pickKeys, removeNullAndUndefinedFromObject, } from "@/app/utils/helpers";
import { codeUnit, createResource, deleteResource, getResource, patchResource, } from "@/app/lib/api/http";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { downloadFileFromBase64 } from "@/app/utils/downloadBase64";
import {
  Attachment,
  FormAction,
  INITIAL_REQUEST,
  INITIAL_REQUEST_LINE,
  Requisition,
  RequisitionLine
} from "@/app/types/requisition";
import RequisitionHeaderSection from "@/app/components/requisitions/forms/components/RequisitionHeaderSection";
import BillingItemsSection from "@/app/components/requisitions/forms/components/BillingItemsSection";
import FormActions from "@/app/components/requisitions/forms/components/FormActions";
import ApprovalSidebar from "@/app/components/approvals/ApprovalSidebar";
import DimensionsInput from "@/app/components/inputs/DimensionsInput";

interface RequisitionFormProps {
  requisitionNo?: string;
  onClose: () => void;
  onSuccess?: () => void;
}

const RequisitionForm: React.FC<RequisitionFormProps> = ({
                                                           requisitionNo,
                                                           onClose,
                                                           onSuccess,
                                                         }) => {
  // Hooks and Context
  const {data: session} = useSession();
  const {
    actions: {dispatcher},
  } = usePageLoader();
  const {
    employees,
    fetchSetups,
  } = useMySetups();

  // State
  const [formData, setFormData] = useState<Requisition>(INITIAL_REQUEST);
  const [requisitionLines, setRequisitionLines] = useState<RequisitionLine[]>([
    INITIAL_REQUEST_LINE,
  ]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [requestFor, setRequestFor] = useState("myself");
  const [formAction, setFormAction] = useState<FormAction>("save");

  // Derived values
  const employee = useMemo(
    () => ({
      number: session?.user?.profile?.no,
      shortcutDimension1Code: session?.user?.profile?.shortcutDimension1Code,
      shortcutDimension2Code: session?.user?.profile?.shortcutDimension2Code,
      shortcutDimension3Code: session?.user?.profile?.shortcutDimension3Code,
      shortcutDimension4Code: session?.user?.profile?.shortcutDimension4Code,
    }),
    [session]
  );

  const totalAmount = useMemo(
    () =>
      requisitionLines.reduce(
        (sum, item) => sum + (item.quantity || 0) * (item.unitCost || 0),
        0
      ),
    [requisitionLines]
  );

  const isNotOpen = useMemo(
    () => formData.status && decodeValue(formData.status) !== "Open",
    [formData.status]
  );

  const isEdit = useMemo(() => !!formData.id, [formData.id]);

  // Helper functions
  const handleFormChange = (field: keyof Requisition, value: any) => {
    setFormData((prev) => ({...prev, [field]: value}));
  };

  const handleRequisitionLineChange = (
    index: number,
    field: keyof RequisitionLine,
    value: any
  ) => {
    setRequisitionLines((prevLines) =>
      prevLines.map((line, i) =>
        i === index ? {...line, [field]: value} : line
      )
    );
  };

  const getRequisitionLineAmount = (unitCost: number, quantity: number) => {
    return formatCurrency(unitCost * quantity, formData.currencyCode);
  };

  const addRequisitionLine = () => {
    setRequisitionLines([...requisitionLines, INITIAL_REQUEST_LINE]);
  };

  const removeRequisitionLine = async (index: number, line: RequisitionLine) => {
    try {
      if (line.id) {
        const res = await deleteResource("requisitionLines", {
          data: line,
          primaryKey: ["id"],
        });

        if (res.error) throw new Error(res.error.message);
      }
      setRequisitionLines((prev) => prev.filter((_, i) => i !== index));
    } catch (error: any) {
      await Swal.fire("Error deleting billing item", error.message, "error");
    }
  };

  // Data operations
  const loadRequisition = useCallback(async (requisitionNo: string) => {
    const res = await getResource("requisitions", {
      params: {
        filters: {no: requisitionNo},
        $expand:
          "requisitionLines,attachments($select=tableID,no,documentType,lineNo,id,fileName),approvalEntries($expand=user,approvalCommments)",
      },
    });

    if (res.error) throw new Error(res.error.message);

    const {requisitionLines, attachments, ...requisition} = res.value.at(0);

    if (requisition.requestedFor !== employee.number) {
      setRequestFor("another");
    }

    setFormData(requisition);
    setRequisitionLines(
      requisitionLines.length ? requisitionLines : [INITIAL_REQUEST_LINE]
    );
    setAttachments(attachments);
  }, [employee.number]);

  const loadRequisitionLines = useCallback(async (requisitionNo: string) => {
    const res = await getResource("requisitionLines", {
      params: {
        filters: {documentNo: requisitionNo},
      },
    });

    if (res.error) throw new Error(res.error.message);

    setRequisitionLines(res.value);
  }, []);

  const hydrateRequisitionLine = (
    line: Record<string, any>,
    requisition: Record<string, any>
  ): Record<string, any> => ({
    ...line,
    documentNo: line.documentNo || requisition.no,
    globalDimension1Code: line.globalDimension1Code || requisition.globalDimension1Code,
    globalDimension2Code: line.globalDimension2Code || requisition.globalDimension2Code,
    globalDimension3Code: line.globalDimension3Code || requisition.globalDimension3Code,
    globalDimension4Code: line.globalDimension4Code || requisition.globalDimension4Code,
  });

  const prepareRequisitionLines = (
    lines: RequisitionLine[],
    requisition: Record<string, any>
  ) => {
    return lines.map((line) => {
      const payload = pickKeys(
        hydrateRequisitionLine(line, requisition),
        Object.keys(INITIAL_REQUEST_LINE)
      );

      return removeNullAndUndefinedFromObject(payload);
    });
  };

  const saveRequisitionLines = async (
    lines: RequisitionLine[],
    requisition: Record<string, any>
  ) => {
    const preparedLines: Record<string, any>[] = prepareRequisitionLines(lines, requisition);

    const operations = await Promise.all(
      preparedLines.map(async (payload) => {
        return payload.id
          ? await patchResource("requisitionLines", {
            data: payload,
            primaryKey: ["id"],
          })
          : await createResource("requisitionLines", {data: payload});
      })
    );

    operations.forEach((op, index) => {
      if (op.error) throw new Error(op.error.message);
      handleRequisitionLineChange(index, "id", op.id);
      handleRequisitionLineChange(index, "lineNo", op.lineNo);
    });
  };

  const uploadFiles = async (files: Attachment[], requisitionNo: string) => {
    const operations = await Promise.all(
      files.map((file) =>
        createResource("requisitionAttachments", {
          data: {
            no: requisitionNo,
            fileName: file.fileName,
            attachment: file.base64,
          },
        })
      )
    );

    if (operations.some((op) => op.error)) {
      throw new Error("Error saving attachments");
    }
  };

  const handleViewAttachment = async (file: Attachment) => {
    try {
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: {loading: true, message: "Fetching attachment"},
      });

      let base64 = file.base64;
      if (!base64) {
        const res = await getResource("requisitionAttachments", {
          params: {
            filters: pickKeys(file, [
              "tableID",
              "no",
              "documentType",
              "lineNo",
              "id",
            ]),
          },
        });

        if (res.error) throw new Error(res.error.message);
        base64 = res.value[0].attachment;
      }

      await downloadFileFromBase64(base64, file.fileName);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Error opening attachment";
      toast.error(message);
    } finally {
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: {loading: false, message: ""},
      });
    }
  };

  const handleDeleteAttachment = async (file: Attachment) => {
    try {
      if (file.tableID) {
        const res = await deleteResource("requisitionAttachments", {
          data: pickKeys(file, [
            "tableID",
            "no",
            "documentType",
            "lineNo",
            "id",
          ]),
          primaryKey: ["tableID", "no", "documentType", "lineNo", "id"],
        });

        if (res.error) throw new Error(res.error.message);
      }
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleCancelApprovalRequest = async () => {
    try {
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: {loading: true, message: "Cancelling Approval Request"},
      });

      const res = await codeUnit("cancelRequisitionApprovalRequest", {
        data: {headerNo: formData.no},
      });

      if (res.error) throw new Error(res.error.message);
      await loadRequisition(formData.id);
      await Swal.fire(
        "Success",
        "Requisition approval request has been canceled"
      );
    } catch (error: any) {
      await Swal.fire("Cancel approval request failed", error.message, "error");
    } finally {
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: {loading: false, message: ""},
      });
    }
  };

  // Form submission
  const createRequisition = async (payload: Record<string, any>) => {
    const reqPayload = {
      ...payload,
      requisitionLines: prepareRequisitionLines(requisitionLines, payload),
      attachments: attachments.map((file) => ({
        fileName: file.fileName,
        attachment: file.base64,
      }))
    };

    const res = await createResource("requisitions", {data: reqPayload});

    if (res.error) {
      throw new Error(res.error.message);
    }

    // Fetch lines
    await loadRequisitionLines(res.no);

    return res;
  };

  const updateRequisition = async (payload: Record<string, any>) => {
    const res = await patchResource("requisitions", {
      data: payload,
      primaryKey: ["id"],
    });

    if (res.error) {
      throw new Error(res.error.message);
    }

    await saveRequisitionLines(requisitionLines, res);

    const newFiles = attachments.filter((attachment) => !attachment.tableID);
    if (newFiles.length > 0) await uploadFiles(newFiles, res.no);

    return res;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: {
          loading: true,
          message:
            formAction === "save"
              ? "Saving Request"
              : "Submitting for Approval",
        },
      });

      if (requisitionLines.length === 0) {
        throw new Error("Requisition requires at least one billing item.");
      }

      const strippedPayload = removeNullAndUndefinedFromObject(formData);
      const payload = pickKeys(strippedPayload, Object.keys(INITIAL_REQUEST));

      const reqResponse = payload.id
        ? await updateRequisition(payload)
        : await createRequisition(payload);

      setFormData((prev) => ({...prev, ...reqResponse}));

      if (formAction === "submit") {
        const res = await codeUnit("sendRequisitionForApproval", {
          data: {headerNo: reqResponse.no},
        });

        if (res.error) throw new Error(res.error.message);

        toast.success(`Requisition ${reqResponse.no} has been sent for approval`);
      } else {
        toast.success(`Requisition ${reqResponse.no} has been saved successfully`);
      }

      if (onSuccess) {
        onSuccess();
      }

      onClose();
    } catch (error: any) {
      await Swal.fire(
        `Failed to ${formAction} requisition`,
        error.message,
        "error"
      );
    } finally {
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: {loading: false, message: ""},
      });
    }
  };

  // Effects
  useEffect(() => {
    const prepareFormData = () => {
      setFormData((prev) => ({
        ...prev,
        requestedBy: employee.number,
        requestedFor: employee.number,
        status: "Open",
        globalDimension1Code: employee.shortcutDimension1Code,
        globalDimension2Code: employee.shortcutDimension2Code,
        globalDimension3Code: employee.shortcutDimension3Code,
        globalDimension4Code: employee.shortcutDimension4Code,
      }));
    };

    const fetchRequisition = async (requisitionNo: string) => {
      try {
        dispatcher({
          type: "PATCH_LOADING_STATE",
          payload: {loading: true, message: "Fetching requisition record"},
        });
        await loadRequisition(requisitionNo);
      } catch (error: any) {
        await Swal.fire(
          "Error fetching requisition record",
          error.message,
          "error"
        );
      } finally {
        dispatcher({
          type: "PATCH_LOADING_STATE",
          payload: {loading: false, message: ""},
        });
      }
    };

    const initialize = async () => {
      try {
        await fetchSetups(["employees"]);

        if (requisitionNo) {
          await fetchRequisition(requisitionNo);
        } else {
          prepareFormData();
        }
      } catch (error: any) {
        console.error("Initialization error:", error);
      }
    };

    initialize();
  }, [employee, fetchSetups, requisitionNo, dispatcher, loadRequisition]);

  return (
    <div className="container-fluid d-flex flex-column">
      <div className="row flex-grow-1">
        <div className={isNotOpen ? 'col-md-9' : 'col-12'}>
          <form className="p-2 pt-3" onSubmit={handleSubmit}>
            <RequisitionHeaderSection
              formData={formData}
              requestFor={requestFor}
              attachments={attachments}
              isReadOnly={isNotOpen}
              isEdit={isEdit}
              employees={employees}
              handleFormChange={handleFormChange}
              setRequestFor={setRequestFor}
              setAttachments={setAttachments}
              handleViewAttachment={handleViewAttachment}
              handleDeleteAttachment={handleDeleteAttachment}
            />

            <div className="mb-3">
              <label className="form-label">Specify Dimensions</label>
              <div className="row flex-grow-1 mb-2">
                <DimensionsInput
                  globalDimension1Code={formData.globalDimension1Code}
                  globalDimension2Code={formData.globalDimension2Code}
                  globalDimension3Code={formData.globalDimension3Code}
                  globalDimension4Code={formData.globalDimension4Code}
                  budgetCode={formData.budgetCode}
                  projectCode={formData.projectCode}
                  isReadOnly={isNotOpen}
                  fieldClasses="col-md-6 mb-2"
                  onFormChange={handleFormChange}
                />
              </div>
            </div>

            <BillingItemsSection
              requisitionLines={requisitionLines}
              formData={formData}
              totalAmount={totalAmount}
              isReadOnly={isNotOpen}
              handleRequisitionLineChange={handleRequisitionLineChange}
              getRequisitionLineAmount={getRequisitionLineAmount}
              addRequisitionLine={addRequisitionLine}
              removeRequisitionLine={removeRequisitionLine}
            />

            <FormActions
              isReadOnly={isNotOpen}
              formData={formData}
              onClose={onClose}
              setFormAction={setFormAction}
              handleCancelApprovalRequest={handleCancelApprovalRequest}
            />
          </form>
        </div>

        {isNotOpen && (
          <ApprovalSidebar documentNo={formData.no} documentDate={formData.documentDate}/>
        )}
      </div>
    </div>
  );
};

export default RequisitionForm;