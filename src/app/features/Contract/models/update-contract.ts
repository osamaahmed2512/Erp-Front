import { ContractType, EmploymentType } from "./contract-options";

export interface UpdateContract {
    salaryStructureId: string;
    startDate: string;
    endDate: string | null;
    noticePeriodDays: number | null;
    probationEndDate: string | null;
    type: ContractType;
    employmentType: EmploymentType;
}
