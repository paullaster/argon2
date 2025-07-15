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
  Loader2,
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
  onAttachmentCountChange?: (count: number) => void;
  loading?: boolean;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ClaimAttachmentsUpload: React.FC<Props> = ({
  claimNo,
  status,
  canEdit,
  uploadedFiles,
  setUploadedFiles,
  onAttachmentCountChange,
  loading = false,
}) => {
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [showFullList, setShowFullList] = useState(false);
  const [hoveredFileId, setHoveredFileId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingFileId, setDeletingFileId] = useState<number | null>(null);
  const [downloadingFileId, setDownloadingFileId] = useState<number | null>(
    null
  );
  const isEditable = canEdit && (!status || ["open", "rejected"].includes(status.toLowerCase()));

  // Upload helper
  const uploadFile = async (file: File) => {
    setUploading(true);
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
      } finally {
        setUploading(false);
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
            metadataOnly: false, // Full data loaded
          }))
        );
      }
    } catch {
      toast.error("Failed to fetch attachments");
    }
  }, [claimNo, setUploadedFiles]);

  // Lazy load individual file data
  const loadFileData = async (file: any) => {
    if (!file.metadataOnly || downloadingFileId === file.id) return;

    setDownloadingFileId(file.id);
    try {
      const res = await getResource("cashManagementAttachment", {
        params: {
          filters: {
            no: claimNo,
            id: file.id,
          },
        },
      });

      if (!res?.error && res.value?.[0]) {
        const fullFile = res.value[0];
        // Update this specific file with full data
        setUploadedFiles((prev) =>
          prev.map((f) =>
            f.id === file.id
              ? {
                  ...f,
                  base64: fullFile.attachment,
                  metadataOnly: false,
                }
              : f
          )
        );
        return fullFile.attachment;
      }
    } catch {
      toast.error("Failed to load file data");
    } finally {
      setDownloadingFileId(null);
    }
    return null;
  };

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

  useEffect(() => {
    if (onAttachmentCountChange) {
      onAttachmentCountChange(uploadedFiles.length);
    }
  }, [uploadedFiles, onAttachmentCountChange]);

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
                pendingUpload: true,
                metadataOnly: false,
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
    disabled: !isEditable || uploading,
  });

  const handleDownload = async (file: any) => {
    let base64Data = file.base64;

    // If file is metadata-only, load the full data first
    if (file.metadataOnly) {
      base64Data = await loadFileData(file);
      if (!base64Data) return;
    }

    const byteString = atob(base64Data || "");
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

    setDeletingFileId(file.id);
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
        toast.success("File deleted");
        fetchAttachments();
      } else {
        toast.error(res.error.message);
      }
    } catch {
      toast.error("Deletion failed");
    } finally {
      setDeletingFileId(null);
    }
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/"))
      return <Image size={12} className="text-info" />;
    if (type === "application/pdf")
      return <FileText size={12} className="text-danger" />;
    return <FileIcon size={12} className="text-muted" />;
  };

  const displayedFiles = showFullList
    ? uploadedFiles
    : uploadedFiles.slice(0, 3);

  if (loading) {
    return (
      <div className="text-center py-2">
        <Loader2 size={16} className="text-primary animate-spin mb-1" />
        <p className="text-muted small mb-0">Loading attachments...</p>
      </div>
    );
  }

  return (
    <div className="border rounded px-2 py-1">
      {/* Compact Header */}
      <div className="d-flex align-items-center justify-content-between mb-1">
        <div className="d-flex align-items-center">
          <Paperclip size={14} className="text-muted me-1" />
          <span className="fw-medium" style={{ fontSize: "12px" }}>
            Expense Receipts
          </span>
          {uploadedFiles.length > 0 && (
            <span
              className="badge bg-light text-muted ms-1"
              style={{ fontSize: "10px" }}
            >
              {uploadedFiles.length}
            </span>
          )}
        </div>

        {isEditable && (
          <div
            {...getRootProps({
              className: `btn btn-outline-danger btn-sm d-flex align-items-center px-2 py-1 ${
                isDragActive ? "border-danger bg-danger bg-opacity-10" : ""
              } ${uploading ? "disabled" : ""}`,
              style: {
                cursor: uploading ? "not-allowed" : "pointer",
                fontSize: "11px",
              },
            })}
          >
            <input {...getInputProps()} />
            {uploading ? (
              <>
                <Loader2 size={12} className="me-1 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Plus size={12} className="me-1" />
                Add Receipt
              </>
            )}
          </div>
        )}
      </div>

      {/* File List - Ultra Compact */}
      {uploadedFiles.length > 0 && (
        <div>
          <div
            style={{
              maxHeight: showFullList ? "100px" : "60px",
              overflowY: "auto",
            }}
          >
            {displayedFiles.map((file) => (
              <div
                key={file.id}
                className={`d-flex align-items-center py-1 px-1 mb-1 rounded position-relative ${
                  deletingFileId === file.id ? "opacity-50" : ""
                }`}
                style={{
                  fontSize: "11px",
                  backgroundColor:
                    hoveredFileId === file.id ? "#f8f9fa" : "transparent",
                  cursor: "default",
                  transition: "all 0.15s ease",
                  minHeight: "20px",
                }}
                onMouseEnter={() => setHoveredFileId(file.id)}
                onMouseLeave={() => setHoveredFileId(null)}
              >
                {/* File Info */}
                <div className="d-flex align-items-center flex-grow-1 min-width-0">
                  <div className="me-1 flex-shrink-0">
                    {getFileIcon(file.type)}
                  </div>
                  <div
                    className="text-truncate"
                    title={file.name}
                    style={{ fontSize: "11px" }}
                  >
                    {file.name}
                  </div>
                  {file.pendingUpload && (
                    <span
                      className="badge bg-warning text-dark ms-1"
                      style={{ fontSize: "9px" }}
                    >
                      Pending
                    </span>
                  )}
                  {file.metadataOnly && (
                    <span
                      className="badge bg-info text-white ms-1"
                      style={{ fontSize: "9px" }}
                      title="Click download to load full file"
                    >
                      Preview
                    </span>
                  )}
                </div>

                {/* Hover Actions */}
                {hoveredFileId === file.id && (
                  <div
                    className="d-flex gap-1 ms-1 position-absolute end-0 me-1"
                    style={{ backgroundColor: "#f8f9fa" }}
                  >
                    <button
                      className="btn btn-sm p-0 text-primary border-0"
                      onClick={() => handleDownload(file)}
                      title={
                        file.metadataOnly ? "Load and Download" : "Download"
                      }
                      disabled={downloadingFileId === file.id}
                      style={{
                        width: "18px",
                        height: "18px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {downloadingFileId === file.id ? (
                        <Loader2 size={10} className="animate-spin" />
                      ) : (
                        <Download size={10} />
                      )}
                    </button>
                    {isEditable && (
                      <button
                        className="btn btn-sm p-0 text-danger border-0"
                        onClick={() => handleDelete(file)}
                        title="Delete"
                        disabled={deletingFileId === file.id}
                        style={{
                          width: "18px",
                          height: "18px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {deletingFileId === file.id ? (
                          <Loader2 size={10} className="animate-spin" />
                        ) : (
                          <Trash2 size={10} />
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Show More/Less Toggle */}
          {uploadedFiles.length > 3 && (
            <div className="text-center mt-1">
              <button
                className="btn btn-link btn-sm text-decoration-none p-0"
                style={{ fontSize: "10px" }}
                onClick={() => setShowFullList(!showFullList)}
              >
                {showFullList
                  ? `Show Less`
                  : `+${uploadedFiles.length - 3} More`}
              </button>
            </div>
          )}

          {/* File Size Info */}
          <div className="d-flex align-items-center mt-1 pt-1 border-top">
            <AlertCircle size={10} className="text-muted me-1" />
            <small className="text-muted" style={{ fontSize: "9px" }}>
              PDF, JPG, PNG • Max 5MB each
              {uploadedFiles.some((f) => f.metadataOnly) &&
                " • Some files load on demand"}
            </small>
          </div>
        </div>
      )}

      {/* Empty State Message */}
      {uploadedFiles.length === 0 && (
        <div className="text-center py-1">
          <small className="text-muted" style={{ fontSize: "10px" }}>
            No receipts uploaded yet
          </small>
        </div>
      )}

      {/* Drag Overlay */}
      {isDragActive && isEditable && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{
            backgroundColor: "rgba(13, 110, 253, 0.1)",
            zIndex: 9999,
            backdropFilter: "blur(2px)",
          }}
        >
          <div className="text-center bg-white p-3 rounded shadow">
            <UploadCloud size={32} className="text-primary mb-2" />
            <h6 className="text-primary">Drop files here</h6>
            <p className="text-muted mb-0 small">
              Release to upload attachments
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClaimAttachmentsUpload;
