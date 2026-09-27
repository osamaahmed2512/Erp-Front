import { SalaryRuleCalculationType, SalaryRulePercentageBase } from "../../SalaryRule/models/salary-rule-options";

export interface SalaryStructureRule {
    id: string,
    salaryStructureId: string,
    salaryRuleId: string,
    salaryRuleName: string,
    salaryRuleCode: string,
    sequence: number,
    calculationType: SalaryRuleCalculationType,
    fixedAmount: number | null,
    percentage: number | null,
    percentageBase: SalaryRulePercentageBase | null,
    isActive: boolean,
    status: string
}
