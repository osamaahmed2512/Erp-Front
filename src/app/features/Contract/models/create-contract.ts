import { ContractType, EmploymentType } from "./contract-options";

export interface CreateContractSalary {
    basicSalary: number;
    effectiveFrom: string;
    effectiveTo: string | null;
}

export interface CreateContract {
    employeeId: string;
    salaryStructureId: string;
    startDate: string;
    endDate: string | null;
    noticePeriodDays: number | null;
    probationEndDate: string | null;
    type: ContractType;
    employmentType: EmploymentType;
    salary: CreateContractSalary;
}
