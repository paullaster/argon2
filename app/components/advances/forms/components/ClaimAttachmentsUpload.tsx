"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
  UploadCloud,
  File as FileIcon,
  FileText,
  Image,
  Download,
  Trash2,
  AlertCircle,
  Paperclip,
  Plus,
} from "lucide-react";
import Swal from "sweetalert2";
import {
  createResource,
  getResource,
  deleteResource,
} from "@/app/lib/api/http";
import { toast } from "react-toastify";
import "../Travel/upload.css";

interface Props {
  claimNo: string;
  status: string;
  canEdit: boolean;
  uploadedFiles: any[];
  setUploadedFiles: React.Dispatch<React.SetStateAction<any[]>>;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ClaimAttachmentsUpload: React.FC<Props> = ({
  claimNo,
  status,
  canEdit,
  uploadedFiles,
  setUploadedFiles,
}) => {
  const [dragOver, setDragOver] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [showFullList, setShowFullList] = useState(false);
  const isEditable = canEdit && (!status || status.toLowerCase() === "open");

  // Upload helper
  const uploadFile = async (file: File) => {
    const reader = new FileReader();

    reader.onloadend = async () => {
      const base64 = (reader.result as string).split(",")[1];

      const payload = {
        no: claimNo,
        fileName: file.name,
        attachment: base64,
      };

      try {
        const res = await createResource("cashManagementAttachment", {
          data: payload,
        });

        if (res?.error) {
          toast.error(res.error.message);
        } else {
          toast.success(`Uploaded: ${file.name}`);
          fetchAttachments();
        }
      } catch {
        toast.error("Upload failed");
      }
    };

    reader.readAsDataURL(file);
  };

  const fetchAttachments = useCallback(async () => {
    try {
      const res = await getResource("cashManagementAttachment", {
        params: { filters: { no: claimNo } },
      });

      if (!res?.error) {
        setUploadedFiles(
          (res.value || []).map((f: any) => ({
            ...f,
            id: f.id,
            name: f.fileName,
            uploadedAt: f.createdAt || new Date().toISOString(),
            type: f.attachmentMimeType || "application/octet-stream",
            base64: f.attachment,
          }))
        );
      }
    } catch {
      toast.error("Failed to fetch attachments");
    }
  }, [claimNo, setUploadedFiles]);

  // Automatically upload pending files when claimNo becomes available
  useEffect(() => {
    if (claimNo && pendingFiles.length > 0) {
      pendingFiles.forEach((file) => uploadFile(file));
      setPendingFiles([]);
    }
  }, [claimNo, pendingFiles]);

  useEffect(() => {
    if (claimNo) fetchAttachments();
  }, [fetchAttachments, claimNo]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      for (const file of acceptedFiles) {
        if (file.size > MAX_FILE_SIZE) {
          toast.warning(`${file.name} exceeds 5MB limit`);
          continue;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(",")[1];

          if (!claimNo) {
            setUploadedFiles((prev) => [
              ...prev,
              {
                id: Date.now(),
                name: file.name,
                uploadedAt: new Date().toISOString(),
                type: file.type,
                base64,
                pendingUpload: true, // 🔑 flag
              },
            ]);
            toast.info(`Saved "${file.name}" until claim is submitted.`);
          } else {
            uploadFile(file);
          }
        };
        reader.readAsDataURL(file);
      }
    },
    [claimNo]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [], "image/*": [] },
    multiple: true,
    disabled: !isEditable,
  });

  const handleDownload = async (file: any) => {
    const byteString = atob(file.base64 || "");
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++)
      ia[i] = byteString.charCodeAt(i);

    const blob = new Blob([ab], { type: file.type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (file: any) => {
    if (!isEditable) return;

    const confirm = await Swal.fire({
      title: "Delete?",
      text: file.name,
      icon: "warning",
      showCancelButton: true,
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await deleteResource("cashManagementAttachment", {
        primaryKey: ["tableID", "no", "documentType", "lineNo", "id"],
        data: {
          tableID: file.tableID,
          no: file.no,
          documentType: file.documentType,
          lineNo: file.lineNo,
          id: file.id,
        },
      });

      if (!res?.error) {
        setPendingFiles((prev: File[]) => [...prev, file]);
        toast.success("File deleted");
      } else {
        toast.error(res.error.message);
      }
    } catch {
      toast.error("Deletion failed");
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/"))
      return <Image size={16} className="text-info" />;
    if (type === "application/pdf")
      return <FileText size={16} className="text-danger" />;
    return <FileIcon size={16} className="text-muted" />;
  };

  const displayedFiles = showFullList
    ? uploadedFiles
    : uploadedFiles.slice(0, 2);

  return (
    <div className="border rounded px-2 py-3 mb-3">
      {/* Compact Header with Upload */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div className="d-flex align-items-center">
          <Paperclip size={18} className="text-muted me-2" />
          <span className="fw-bold">Uploaded Expense Receipts</span>
          <span className="badge bg-light text-muted ms-2">
            {uploadedFiles.length}
          </span>
        </div>

        {isEditable && (
          <div
            {...getRootProps({
              className: `btn btn-outline-danger btn-sm d-flex align-items-center ${
                isDragActive ? "border-danger bg-danger bg-opacity-10" : ""
              }`,
              style: { cursor: "pointer" },
            })}
          >
            <input {...getInputProps()} />
            <Plus size={16} className="me-1" />
            Upload Receipt(s)
          </div>
        )}
      </div>

      {/* File Size Info - only show when files exist */}
      {uploadedFiles.length > 0 && (
        <div className="d-flex align-items-center mb-3">
          <AlertCircle size={14} className="text-muted me-1" />
          <small className="text-muted">
            PDF, JPG, PNG files • Max 5MB each
          </small>
        </div>
      )}

      {/* Compact File List - Only show when files exist */}
      {uploadedFiles.length > 0 && (
        <div>
          {displayedFiles.map((file) => (
            <div
              key={file.id}
              className="d-flex align-items-center py-2 px-3 mb-2 bg-light rounded"
            >
              <div className="me-2">{getFileIcon(file.type)}</div>
              <div className="flex-grow-1 min-width-0">
                <div
                  className="text-truncate fw-medium"
                  style={{ fontSize: "14px" }}
                >
                  {file.name}
                </div>
                <div className="text-muted" style={{ fontSize: "12px" }}>
                  {formatDate(file.uploadedAt)}
                </div>
              </div>
              <div className="d-flex gap-2 ms-2">
                <button
                  className="btn btn-sm btn-light text-primary border-0 rounded-circle d-flex align-items-center justify-content-center"
                  onClick={() => handleDownload(file)}
                  title="Download"
                  style={{ width: "36px", height: "36px" }}
                >
                  <Download size={16} />
                </button>
                {isEditable && (
                  <button
                    className="btn btn-sm btn-light text-danger border-0 rounded-circle d-flex align-items-center justify-content-center"
                    onClick={() => handleDelete(file)}
                    title="Delete"
                    style={{ width: "36px", height: "36px" }}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* Show More/Less Toggle */}
          {uploadedFiles.length > 2 && (
            <button
              className="btn btn-link btn-sm text-decoration-none p-0"
              onClick={() => setShowFullList(!showFullList)}
            >
              {showFullList
                ? `Show Less`
                : `Show ${uploadedFiles.length - 2} More Files`}
            </button>
          )}
        </div>
      )}

      {/* Enhanced Drop Zone (only when dragging) */}
      {isDragActive && isEditable && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{
            backgroundColor: "rgba(13, 110, 253, 0.1)",
            zIndex: 9999,
            backdropFilter: "blur(2px)",
          }}
          onDragLeave={() => setDragOver(false)}
        >
          <div className="text-center bg-white p-4 rounded shadow">
            <UploadCloud size={48} className="text-primary mb-2" />
            <h5 className="text-primary">Drop files here</h5>
            <p className="text-muted mb-0">Release to upload attachments</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClaimAttachmentsUpload;
