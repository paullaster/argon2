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