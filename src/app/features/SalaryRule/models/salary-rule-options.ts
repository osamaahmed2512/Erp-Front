export enum SalaryRuleCalculationType {
    FixedAmount = 1,
    Percentage = 2,
    Formula = 3,
    // Amount = WorkEntryType quantity (hours/days) x rate x Percentage; reuses Percentage/PercentageBase.
    WorkEntry = 4
}

export enum SalaryRulePercentageBase {
    BasicSalary = 1,
    GrossSalary = 2,
    HourlyRate = 3,
    DailyRate = 4
}

export const CALCULATION_TYPE_OPTIONS = [
    { value: SalaryRuleCalculationType.FixedAmount, label: 'Fixed Amount' },
    { value: SalaryRuleCalculationType.Percentage, label: 'Percentage' },
    { value: SalaryRuleCalculationType.Formula, label: 'Formula' },
    { value: SalaryRuleCalculationType.WorkEntry, label: 'Work Entry (Hours/Days × Rate)' },
];

export const PERCENTAGE_BASE_OPTIONS = [
    { value: SalaryRulePercentageBase.BasicSalary, label: 'Basic Salary' },
    { value: SalaryRulePercentageBase.GrossSalary, label: 'Gross Salary' },
    { value: SalaryRulePercentageBase.HourlyRate, label: 'Hourly Rate' },
    { value: SalaryRulePercentageBase.DailyRate, label: 'Daily Rate' },
];

// Work Entry rules can only be rated against Hourly Rate or Daily Rate (not Basic/Gross Salary).
export const WORK_ENTRY_RATE_BASE_OPTIONS = PERCENTAGE_BASE_OPTIONS.filter(
    (x) => x.value === SalaryRulePercentageBase.HourlyRate || x.value === SalaryRulePercentageBase.DailyRate
);
