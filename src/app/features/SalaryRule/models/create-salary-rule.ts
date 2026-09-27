import { SalaryRule } from "./salary-rule";

export interface CreateSalaryRule extends SalaryRule {
    companyId: string
}
