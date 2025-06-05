"use client";

import { useState, useMemo } from "react";
import { useSession } from "next-auth/react";
import {Download} from "lucide-react";
import SanitizedDataTable from "../../tables/SanitizedDataTable";

interface Attachment {
    keyID: string;
    id: string;
    relatedRecordId: string;
    no?: string;
    documentCode?: string;
    attachment?: string;
    attachedDate?: string;
}

export default function DependantsTab() {
    const { data: session } = useSession();
    const [isSaving, setIsSaving] = useState(false);
    const [attachments, setAttachments] = useState([]);
    // const [newAttachment, setNewAttachment] = useState<Attachment>({});

    const profileNo = session?.user?.profile?.no;

    const columns = useMemo(
        () => [
            {
                name: "Name",
                selector: (row: Attachment) => row.no,
                sortable: true,
            },
            {
                name: "Relationship",
                selector: (row: Attachment) => row.documentCode,
                sortable: true,
            },
            {
                name: "Nationality",
                selector: (row: Attachment) => row.attachedDate,
                sortable: true,
            },
            {
                name: "Action",
                cell: (_: Attachment, index: number) => (
                    <button
                        className="btn btn-sm btn-primary"
                        onClick={() => (index)}
                        title="Delete"
                    >
                        <Download size={16} />
                    </button>
                ),
                ignoreRowClick: true,
                width: "100px",
            },
        ],
        []
    );

    return (
        <>
            <div className="card">
                <div className="card-header d-flex justify-content-between align-items-center">
                    <h4 className="card-title mb-0">Dependants</h4>
                    <button
                        className="btn btn-sm btn-danger"
                        onClick={() => (console.log('nmdfndf'))}
                    >
                        + Add Dependant
                    </button>
                </div>
                <div className="card-body pt-2">
                    <SanitizedDataTable
                        title=""
                        columns={columns}
                        data={attachments}
                        loading={false}
                        searchPlaceholder="Search dependants..."
                    />
                </div>
            </div>
        </>
    );
}
