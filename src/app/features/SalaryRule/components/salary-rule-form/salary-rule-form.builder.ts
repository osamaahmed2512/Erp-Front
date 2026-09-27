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

    fixed.setValidators(type === SalaryRuleCalculationType.FixedAmount ? [Validators.required, Validators.min(0.01)] : []);
    percentage.setValidators(type === SalaryRuleCalculationType.Percentage ? [Validators.required, Validators.min(0.0001), Validators.max(1000)] : []);
    base.setValidators(type === SalaryRuleCalculationType.Percentage ? [Validators.required] : []);

    if (type !== SalaryRuleCalculationType.FixedAmount) fixed.setValue(null, { emitEvent: false });
    if (type !== SalaryRuleCalculationType.Percentage) {
      percentage.setValue(null, { emitEvent: false });
      base.setValue(null, { emitEvent: false });
    }

    [fixed, percentage, base].forEach((c) => c.updateValueAndValidity({ emitEvent: false }));
  };

  form.controls['calculationType'].valueChanges.subscribe((type) => applyCalculationType(Number(type)));
  applyCalculationType(SalaryRuleCalculationType.FixedAmount);

  return form;
}

export function toSalaryRulePayload(form: FormGroup, companyId: string): SalaryRule & { companyId: string } {
  const raw = form.getRawValue();
  const type = Number(raw.calculationType) as SalaryRuleCalculationType;

  return {
    name: raw.name.trim(),
    code: raw.code.trim(),
    categoryId: raw.categoryId,
    sequence: Number(raw.sequence),
    calculationType: type,
    fixedAmount: type === SalaryRuleCalculationType.FixedAmount ? Number(raw.fixedAmount) : null,
    percentage: type === SalaryRuleCalculationType.Percentage ? Number(raw.percentage) : null,
    percentageBase: type === SalaryRuleCalculationType.Percentage ? Number(raw.percentageBase) : null,
    workEntryTypeId: raw.workEntryTypeId || null,
    isActive: raw.isActive,
    companyId,
  };
}
