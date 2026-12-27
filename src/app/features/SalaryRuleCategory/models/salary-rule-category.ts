import { SalaryRuleCategoryType } from "./salary-rule-category-options";

export interface SalaryRuleCategory {
    name: string,
    code: string,
    type: SalaryRuleCategoryType,
    isActive: boolean
}
