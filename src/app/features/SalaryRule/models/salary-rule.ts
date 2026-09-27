import { SalaryRuleCalculationType, SalaryRulePercentageBase } from "./salary-rule-options";

export interface SalaryRule {
    name: string,
    code: string,
    categoryId: string,
    sequence: number,
    calculationType: SalaryRuleCalculationType,
    fixedAmount: number | null,
    percentage: number | null,
    percentageBase: SalaryRulePercentageBase | null,
    workEntryTypeId: string | null,
    isActive: boolean
}
