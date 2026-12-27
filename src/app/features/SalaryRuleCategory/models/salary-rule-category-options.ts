export enum SalaryRuleCategoryType {
    Earning = 1,
    Deduction = 2,
    CompanyContribution = 3
}

export const CATEGORY_TYPE_OPTIONS = [
    { value: SalaryRuleCategoryType.Earning, label: 'Earning (+)', hint: 'Adds to gross salary' },
    { value: SalaryRuleCategoryType.Deduction, label: 'Deduction (−)', hint: 'Subtracted from net salary' },
    { value: SalaryRuleCategoryType.CompanyContribution, label: 'Company Contribution', hint: 'Employer cost, does not affect net salary' },
];

export function categoryTypeLabel(type: SalaryRuleCategoryType | null | undefined): string {
    return CATEGORY_TYPE_OPTIONS.find((x) => x.value === type)?.label ?? '-';
}

export function categoryTypeBadgeClass(label: string): string {
    if (label.startsWith('Earning')) return 'bg-emerald-50 text-emerald-700';
    if (label.startsWith('Deduction')) return 'bg-red-50 text-red-700';
    return 'bg-slate-100 text-slate-600';
}
