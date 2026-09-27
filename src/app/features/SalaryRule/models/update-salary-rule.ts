import { SalaryRule } from "./salary-rule";

export interface UpdateSalaryRule extends SalaryRule {
    companyId: string
}
