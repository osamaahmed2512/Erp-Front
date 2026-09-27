import { Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DropDownDto } from '../../../../shared/Models/drop-down-dto';
import { ValidationMessage } from '../../../../shared/components/validation-message/validation-message';
import {
  CALCULATION_TYPE_OPTIONS,
  PERCENTAGE_BASE_OPTIONS,
  SalaryRuleCalculationType,
} from '../../models/salary-rule-options';

@Component({
  selector: 'app-salary-rule-form',
  imports: [ReactiveFormsModule, CommonModule, ValidationMessage],
  templateUrl: './salary-rule-form.html',
})
export class SalaryRuleForm {
  @Input({ required: true }) form!: FormGroup;
  @Input() isSuperAdmin = false;
  @Input() companies: DropDownDto[] = [];
  @Input() categories: DropDownDto[] = [];
  @Input() workEntryTypes: DropDownDto[] = [];

  readonly calculationTypes = CALCULATION_TYPE_OPTIONS;
  readonly percentageBases = PERCENTAGE_BASE_OPTIONS;

  get isFixed(): boolean {
    return Number(this.form.get('calculationType')?.value) === SalaryRuleCalculationType.FixedAmount;
  }

  get isPercentage(): boolean {
    return Number(this.form.get('calculationType')?.value) === SalaryRuleCalculationType.Percentage;
  }
}
