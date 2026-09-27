import { SalaryRule } from "./salary-rule";

export interface GetSalaryRule extends SalaryRule {
    id: string,
    status: string,
    categoryName: string,
    workEntryTypeName: string | null,
    companyName: string,
    companyId: string
}
