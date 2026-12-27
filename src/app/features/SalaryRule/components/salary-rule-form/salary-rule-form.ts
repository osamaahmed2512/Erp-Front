import { Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DropDownDto } from '../../../../shared/Models/drop-down-dto';
import { ValidationMessage } from '../../../../shared/components/validation-message/validation-message';
import {
  CALCULATION_TYPE_OPTIONS,
  PERCENTAGE_BASE_OPTIONS,
  WORK_ENTRY_RATE_BASE_OPTIONS,
  SalaryRuleCalculationType,
} from '../../models/salary-rule-options';
import {
  SalaryRuleCategoryType,
  categoryTypeLabel,
} from '../../../SalaryRuleCategory/models/salary-rule-category-options';

@Component({
  selector: 'app-salary-rule-form',
  imports: [ReactiveFormsModule, CommonModule, ValidationMessage],
  templateUrl: './salary-rule-form.html',
})
export class SalaryRuleForm {
  @Input({ required: true }) form!: FormGroup;
  @Input() isSuperAdmin = false;
  @Input() companies: DropDownDto[] = [];
  // The category dropdown API also returns each category's type (Earning / Deduction / Company Contribution).
  @Input() categories: (DropDownDto & { type?: SalaryRuleCategoryType })[] = [];
  @Input() workEntryTypes: DropDownDto[] = [];

  readonly calculationTypes = CALCULATION_TYPE_OPTIONS;
  readonly percentageBases = PERCENTAGE_BASE_OPTIONS;
  readonly workEntryRateBases = WORK_ENTRY_RATE_BASE_OPTIONS;

  typeLabel(type: SalaryRuleCategoryType | undefined): string {
    return categoryTypeLabel(type);
  }

  get selectedCategoryType(): string {
    const category = this.categories.find((x) => x.id === this.form.get('categoryId')?.value);
    return category ? categoryTypeLabel(category.type) : '';
  }

  get isFixed(): boolean {
    return Number(this.form.get('calculationType')?.value) === SalaryRuleCalculationType.FixedAmount;
  }

  get isPercentage(): boolean {
    return Number(this.form.get('calculationType')?.value) === SalaryRuleCalculationType.Percentage;
  }

  get isWorkEntry(): boolean {
    return Number(this.form.get('calculationType')?.value) === SalaryRuleCalculationType.WorkEntry;
  }
}
