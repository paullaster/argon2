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
  setUploadedFiles: (files: any[]) => void;
}

interface UploadedFile {
  id: number;
  name: string;
  uploadedAt: string;
  type: string;
  base64: string;
  no: string;
  lineNo: number;
  documentType: string;
  tableID: number;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ClaimAttachmentsUpload: React.FC<Props> = ({ claimNo, status }) => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [dragOver, setDragOver] = useState(false);

  const isEditable = status?.toLowerCase() === "open";

  const fetchAttachments = useCallback(async () => {
    try {
      const res = await getResource("cashManagementAttachment", {
        params: { filters: { no: claimNo } },
      });

      if (res.error) {
        toast.error(res.error.message);
        return;
      }

      const files = res.value.map((item: any) => ({
        id: item.id,
        name: item.fileName,
        uploadedAt: item.createdAt || new Date().toISOString(),
        type: item.attachmentMimeType || "application/octet-stream",
        base64: item.attachment,
        no: item.no,
        lineNo: item.lineNo,
        documentType: item.documentType,
        tableID: item.tableID,
      }));

      setUploadedFiles(files);
    } catch {
      toast.error("Failed to load attachments");
    }
  }, [claimNo]);

  useEffect(() => {
    if (claimNo) fetchAttachments();
  }, [fetchAttachments, claimNo]);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (!isEditable) return;
      const file = acceptedFiles[0];
      if (!file) return;

      if (file.size > MAX_FILE_SIZE) {
        Swal.fire("File too large", "Max size is 5MB.", "warning");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = (reader.result as string).split(",")[1];

        const payload = {
          no: claimNo,
          fileName: file.name,
          attachment: base64,
        };

        Swal.fire({ title: "Uploading...", didOpen: () => Swal.showLoading() });

        try {
          const res = await createResource("cashManagementAttachment", {
            data: payload,
          });

          if (res.error) {
            Swal.close();
            Swal.fire("Error", res.error.message, "error");
            return;
          }

          await fetchAttachments();
          Swal.close();
          Swal.fire({
            title: "Upload Successful",
            text: `${file.name} uploaded.`,
            icon: "success",
            timer: 1500,
            showConfirmButton: false,
          });
        } catch {
          Swal.close();
          Swal.fire("Error", "Upload failed", "error");
        }
      };

      reader.readAsDataURL(file);
    },
    [claimNo, fetchAttachments, isEditable]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [], "image/*": [] },
    multiple: false,
    disabled: !isEditable,
  });

  const handleDownload = async (file: UploadedFile) => {
    Swal.fire({ title: "Downloading...", didOpen: () => Swal.showLoading() });

    try {
      const byteString = atob(file.base64 || "");
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }

      const blob = new Blob([ab], { type: file.type });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      a.click();
      URL.revokeObjectURL(url);

      Swal.close();
    } catch {
      Swal.close();
      toast.error("Failed to download the file");
    }
  };

  const handleDelete = (file: UploadedFile) => {
    if (!isEditable) return;

    Swal.fire({
      title: "Are you sure?",
      text: `Delete ${file.name}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        Swal.fire({ title: "Deleting...", didOpen: () => Swal.showLoading() });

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

          if (res.error) {
            Swal.close();
            toast.error(res.error.message);
            return;
          }

          setUploadedFiles((prev) => prev.filter((f) => f.id !== file.id));
          Swal.close();
          Swal.fire("Deleted!", "Your file has been removed.", "success");
        } catch {
          Swal.close();
          toast.error("Failed to delete the file");
        }
      }
    });
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/"))
      return <Image size={24} className="text-info" />;
    if (type === "application/pdf")
      return <FileText size={24} className="text-danger" />;
    return <FileIcon size={24} className="text-primary" />;
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString() +
    " " +
    new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="upload-container mt-4">
      <div className="upload-info">
        <AlertCircle size={20} className="text-primary" />
        <p className="upload-info-text">
          Upload claim attachments (PDF or image).{" "}
          <strong>Max size: 5MB.</strong>
        </p>
      </div>

      <div
        {...getRootProps({
          className: `dropzone ${isDragActive ? "active" : ""} ${
            dragOver ? "drag-over" : ""
          }`,
          onDragEnter: () => setDragOver(true),
          onDragLeave: () => setDragOver(false),
          onDrop: () => setDragOver(false),
        })}
      >
        <input {...getInputProps()} />
        <UploadCloud className="dropzone-icon" size={48} />
        <p className="dropzone-text">
          {isEditable ? "Drag & drop or click to upload" : "View only"}
        </p>
        <p className="dropzone-subtext">PDF, JPG, PNG supported</p>
      </div>

      <div className="file-list">
        {uploadedFiles.length > 0 ? (
          <>
            <div className="file-list-header">
              Uploaded Documents ({uploadedFiles.length})
            </div>
            {uploadedFiles.map((file) => (
              <div key={file.id} className="file-item">
                <div className="file-icon">{getFileIcon(file.type)}</div>
                <div className="file-details">
                  <div className="file-name">{file.name}</div>
                  <div className="file-meta">
                    <span>Uploaded: {formatDate(file.uploadedAt)}</span>
                  </div>
                </div>
                <div className="file-actions">
                  <button
                    type="button"
                    className="btn-icon btn-download"
                    onClick={() => handleDownload(file)}
                    title="Download"
                  >
                    <Download size={18} />
                  </button>
                  {isEditable && (
                    <button
                      type="button"
                      className="btn-icon btn-delete"
                      onClick={() => handleDelete(file)}
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </>
        ) : (
          <div className="file-list-empty">No files uploaded yet</div>
        )}
      </div>
    </div>
  );
};

export default ClaimAttachmentsUpload;
