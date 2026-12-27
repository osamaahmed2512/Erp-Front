import { ContractType, EmploymentType } from "./contract-options";

export interface ContractDetails {
    id: string;
    employeeId: string;
    employeeName: string;
    companyId: string;
    salaryStructureId: string | null;
    salaryStructureName: string | null;
    contractNumber: string;
    startDate: string;
    endDate: string | null;
    type: ContractType;
    employmentType: EmploymentType;
    probationEndDate: string | null;
    noticePeriodDays: number | null;
    basicSalary: number | null;
    status: string;
    createdAt: string;
    updatedAt: string | null;
}
