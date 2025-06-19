export interface ApprovalEntry {
    documentType: string;
    documentNo: string;
    senderID: string;
    approverID: string;
    currencyCode: string;
    status: string;
    sendByName: string;
    approveForName: string;
    recordToApprove: string;
    approveForType: number;
    dateTimeSentForApproval: string;
    dueDate: string;
    entryNo: number;
    sequenceNo: number;
    approverName: string;
    ageing: string;
    approvalComments: ApprovalComment[];
    [key: string]: any;
}

export interface ApprovalComment {
    entryNo: number;
    comment: string;
}


export interface ApprovalDocs {
    [key: string]: any
}