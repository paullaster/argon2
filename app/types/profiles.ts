export interface Dependant {
    id?: string
    name: string;
    relation: string;
    countryOfOrigin: string;
    dob?: string;
    gender?: string;
    profileNo?: string;
    passportNo?: string;
    passportIssueDate?: string;
    passportExpiryDate?: string;
    passportPlaceofIssue?: string;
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

export interface Experience {
    profileType: string
    nameOfFirm: string;
    fromDate: string;
    toDate: string;
    sector: string;
    responsibilitiesDescription: string;
    positionHeld?: string;
    profileNo?: string;
    lineNo?: number;
}
export interface Certification {
    lineNo?: number;
    profileNo?: string;
    institution	 : string
    completionYear: string;
    certificateAwarded: string;
    qualificationCode: string;
    qualificationDescription: string;
    type: string;
    areaOfSpecialization?: string;
    examiningBody?: string;
    startDate?: string;
    endDate?: string;
}