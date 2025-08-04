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
    systemId?: string;
}

export interface Profile {
    no?: string;
    [key: string]: any;
}

export interface StageDocumentChecklist {
    documentIDCode: string;
    description: string;
    appliesToChildren: boolean;
    appliesToSpouse: boolean;
}

export interface OnboardingRequest {
    systemId?: string;
    travelRequestNo?: string;
    currentStage?: string;
    stageDocumentChecklist?: Array<StageDocumentChecklist>;
    // Other known required properties
    employeeNo?: string;
    no?: string;// Example optional property
    passportNo?: string;
    passportIssueDate?: string;
    passportExpiryDate?: string;
    passportPlaceofIssue?: string;
    mothersName?: string;
    requireDLConversion?: boolean;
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
    SystemId?: string;
}
export interface Certification {
    lineNo?: number;
    profileNo?: string;
    profileType?: string;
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
    SystemId?: string;
}