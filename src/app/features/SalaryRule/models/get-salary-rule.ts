import { SalaryRule } from "./salary-rule";
import { SalaryRuleCategoryType } from "../../SalaryRuleCategory/models/salary-rule-category-options";

export interface GetSalaryRule extends SalaryRule {
    id: string,
    status: string,
    categoryName: string,
    categoryType: SalaryRuleCategoryType,
    workEntryTypeName: string | null,
    companyName: string,
    companyId: string
}
