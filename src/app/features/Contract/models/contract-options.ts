export enum ContractType {
    Permanent = 1,
    FixedTerm = 2,
    Temporary = 3,
    Internship = 4,
}

export enum EmploymentType {
    FullTime = 1,
    PartTime = 2,
}

export enum ContractStatus {
    Draft = 1,
    PendingApproval = 2,
    Active = 3,
    Expired = 4,
    Terminated = 5,
    Cancelled = 6,
    Suspended = 7,
}

export const CONTRACT_TYPE_OPTIONS = [
    { value: ContractType.Permanent, label: 'Permanent' },
    { value: ContractType.FixedTerm, label: 'Fixed Term' },
    { value: ContractType.Temporary, label: 'Temporary' },
    { value: ContractType.Internship, label: 'Internship' },
];

export const EMPLOYMENT_TYPE_OPTIONS = [
    { value: EmploymentType.FullTime, label: 'Full Time' },
    { value: EmploymentType.PartTime, label: 'Part Time' },
];

// `key` must match the backend enum name, which the status endpoint parses.
export const CONTRACT_STATUS_OPTIONS = [
    { value: ContractStatus.Draft, key: 'Draft', label: 'Draft' },
    { value: ContractStatus.PendingApproval, key: 'PendingApproval', label: 'Pending Approval' },
    { value: ContractStatus.Active, key: 'Active', label: 'Active' },
    { value: ContractStatus.Suspended, key: 'Suspended', label: 'Suspended' },
    { value: ContractStatus.Expired, key: 'Expired', label: 'Expired' },
    { value: ContractStatus.Cancelled, key: 'Cancelled', label: 'Cancelled' },
];
