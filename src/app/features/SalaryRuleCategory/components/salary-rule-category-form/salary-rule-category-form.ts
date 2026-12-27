import { Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DropDownDto } from '../../../../shared/Models/drop-down-dto';
import { ValidationMessage } from '../../../../shared/components/validation-message/validation-message';
import { CATEGORY_TYPE_OPTIONS } from '../../models/salary-rule-category-options';

@Component({
  selector: 'app-salary-rule-category-form',
  imports: [ReactiveFormsModule, CommonModule, ValidationMessage],
  templateUrl: './salary-rule-category-form.html',
})
export class SalaryRuleCategoryForm {
  @Input({ required: true }) form!: FormGroup;
  @Input() isSuperAdmin = false;
  @Input() companies: DropDownDto[] = [];

  readonly typeOptions = CATEGORY_TYPE_OPTIONS;

  get selectedTypeHint(): string {
    return this.typeOptions.find((x) => x.value === this.form.get('type')?.value)?.hint ?? '';
  }
}
