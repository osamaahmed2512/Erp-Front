import { SalaryRuleCalculationType, SalaryRulePercentageBase } from "../../SalaryRule/models/salary-rule-options";
import { SalaryRuleCategoryType } from "../../SalaryRuleCategory/models/salary-rule-category-options";

export interface AvailableSalaryRule {
    id: string,
    name: string,
    code: string,
    categoryType: SalaryRuleCategoryType
}

export interface SalaryStructureRule {
    id: string,
    salaryStructureId: string,
    salaryRuleId: string,
    salaryRuleName: string,
    salaryRuleCode: string,
    categoryName: string,
    categoryType: SalaryRuleCategoryType,
    sequence: number,
    calculationType: SalaryRuleCalculationType,
    fixedAmount: number | null,
    percentage: number | null,
    percentageBase: SalaryRulePercentageBase | null,
    isActive: boolean,
    status: string
}
