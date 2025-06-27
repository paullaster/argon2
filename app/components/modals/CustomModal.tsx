"use client";

import { JSX } from "react";
import { Modal } from "react-bootstrap";
import PageLoader from "../loaders/PageLoader";

type ModalSize = "sm" | "lg" | "xl" | "xxl";

type CustomModalProps = {
  show: boolean;
  onClose: () => void;
  title?: string;
  titleIcon?: JSX.Element;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: ModalSize;
  centered?: boolean;
  backdrop?: "static" | true;
};

export default function CustomModal({
  show,
  onClose,
  title,
  titleIcon,
  children,
  footer,
  size,
  centered = true,
  backdrop = true,
}: CustomModalProps) {
  const isStandardSize = ["sm", "lg", "xl"].includes(size ?? "");
  const dialogClassName = size === "xxl" ? "modal-xxl" : undefined;

  return (
    <Modal
      show={show}
      onHide={onClose}
      size={isStandardSize ? (size as "sm" | "lg" | "xl") : undefined}
      centered={centered}
      backdrop={backdrop}
      dialogClassName={dialogClassName}
    >
      <PageLoader />

      {title && (
        <Modal.Header closeButton className="bg-danger" closeVariant="white">
          <Modal.Title className="d-flex align-items-center gap-2 text-white">
            {titleIcon}
            {title}
          </Modal.Title>
        </Modal.Header>
      )}

      <Modal.Body className="card">{children}</Modal.Body>

      {footer && <Modal.Footer>{footer}</Modal.Footer>}
    </Modal>
  );
}
