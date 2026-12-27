import { FormControl, FormGroup, Validators } from '@angular/forms';
import { SalaryRule } from '../../models/salary-rule';
import { SalaryRuleCalculationType } from '../../models/salary-rule-options';

export function buildSalaryRuleForm(isSuperAdmin: boolean): FormGroup {
  const form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(150)] }),
    code: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(50)] }),
    categoryId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    sequence: new FormControl<number | null>(0, [Validators.required, Validators.min(0), Validators.max(100000)]),
    calculationType: new FormControl<number>(SalaryRuleCalculationType.FixedAmount, { nonNullable: true }),
    fixedAmount: new FormControl<number | null>(null),
    percentage: new FormControl<number | null>(null),
    percentageBase: new FormControl<number | null>(null),
    workEntryTypeId: new FormControl(''),
    isActive: new FormControl(true, { nonNullable: true }),
    companyId: new FormControl('', isSuperAdmin ? [Validators.required] : []),
  });

  const applyCalculationType = (type: number): void => {
    const fixed = form.controls['fixedAmount'];
    const percentage = form.controls['percentage'];
    const base = form.controls['percentageBase'];
    const workEntryType = form.controls['workEntryTypeId'];
    // Percentage/PercentageBase are shared by Percentage and WorkEntry ("Rate %" / rate base).
    const usesPercentageFields = type === SalaryRuleCalculationType.Percentage || type === SalaryRuleCalculationType.WorkEntry;

    fixed.setValidators(type === SalaryRuleCalculationType.FixedAmount ? [Validators.required, Validators.min(0.01)] : []);
    percentage.setValidators(usesPercentageFields ? [Validators.required, Validators.min(0.0001), Validators.max(1000)] : []);
    base.setValidators(usesPercentageFields ? [Validators.required] : []);
    workEntryType.setValidators(type === SalaryRuleCalculationType.WorkEntry ? [Validators.required] : []);

    if (type !== SalaryRuleCalculationType.FixedAmount) fixed.setValue(null, { emitEvent: false });
    if (!usesPercentageFields) {
      percentage.setValue(null, { emitEvent: false });
      base.setValue(null, { emitEvent: false });
    }

    [fixed, percentage, base, workEntryType].forEach((c) => c.updateValueAndValidity({ emitEvent: false }));
  };

  form.controls['calculationType'].valueChanges.subscribe((type) => applyCalculationType(Number(type)));
  applyCalculationType(SalaryRuleCalculationType.FixedAmount);

  return form;
}

export function toSalaryRulePayload(form: FormGroup, companyId: string): SalaryRule & { companyId: string } {
  const raw = form.getRawValue();
  const type = Number(raw.calculationType) as SalaryRuleCalculationType;
  const usesPercentageFields = type === SalaryRuleCalculationType.Percentage || type === SalaryRuleCalculationType.WorkEntry;

  return {
    name: raw.name.trim(),
    code: raw.code.trim(),
    categoryId: raw.categoryId,
    sequence: Number(raw.sequence),
    calculationType: type,
    fixedAmount: type === SalaryRuleCalculationType.FixedAmount ? Number(raw.fixedAmount) : null,
    percentage: usesPercentageFields ? Number(raw.percentage) : null,
    percentageBase: usesPercentageFields ? Number(raw.percentageBase) : null,
    workEntryTypeId: raw.workEntryTypeId || null,
    isActive: raw.isActive,
    companyId,
  };
}
