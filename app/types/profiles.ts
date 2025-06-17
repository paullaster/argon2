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