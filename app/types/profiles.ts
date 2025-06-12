export interface Dependant {
    id: string
    name: string;
    relation: string;
    countryOfOrigin: string;
    dob?: string;
    gender?: string;
    profileNo?: string;
    lineNo?: number;
}

export interface Profile {
    no?: string;
    [key: string]: any;
}

interface StageDocumentChecklistItem {
    documentIDCode: string;
    description: string;
    // Add other properties if they exist in your actual data
}
export interface OnboardingRequest {
    travelRequestNo: string;
    currentStage: string;
    stageDocumentChecklist: Array<{
        documentIDCode: string;
        description: string;
    }>;
    // Other known required properties
    employeeNo?: string;
    no?: string;// Example optional property
}