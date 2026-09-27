export enum SalaryRuleCalculationType {
    FixedAmount = 1,
    Percentage = 2,
    Formula = 3
}

export enum SalaryRulePercentageBase {
    BasicSalary = 1,
    GrossSalary = 2,
    HourlyRate = 3
}

export const CALCULATION_TYPE_OPTIONS = [
    { value: SalaryRuleCalculationType.FixedAmount, label: 'Fixed Amount' },
    { value: SalaryRuleCalculationType.Percentage, label: 'Percentage' },
    { value: SalaryRuleCalculationType.Formula, label: 'Formula' },
];

export const PERCENTAGE_BASE_OPTIONS = [
    { value: SalaryRulePercentageBase.BasicSalary, label: 'Basic Salary' },
    { value: SalaryRulePercentageBase.GrossSalary, label: 'Gross Salary' },
    { value: SalaryRulePercentageBase.HourlyRate, label: 'Hourly Rate' },
];
