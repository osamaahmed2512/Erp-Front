import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { SalaryStructureRuleService } from '../../Services/salary-structure-rule.service';
import { AvailableSalaryRule, SalaryStructureRule } from '../../models/salary-structure-rule';
import {
  SalaryRuleCategoryType,
  categoryTypeBadgeClass,
  categoryTypeLabel,
} from '../../../SalaryRuleCategory/models/salary-rule-category-options';
import {
  CALCULATION_TYPE_OPTIONS,
  PERCENTAGE_BASE_OPTIONS,
  SalaryRuleCalculationType,
} from '../../../SalaryRule/models/salary-rule-options';

@Component({
  selector: 'app-salary-structure-rules-panel',
  imports: [CommonModule, FormsModule],
  templateUrl: './salary-structure-rules-panel.html',
})
export class SalaryStructureRulesPanel implements OnChanges {
  @Input({ required: true }) structureId!: string;
  @Input({ required: true }) companyId!: string;

  assigned: SalaryStructureRule[] = [];
  available: AvailableSalaryRule[] = [];
  selectedRuleId = '';
  loading = false;
  saving = false;

  constructor(
    private readonly ruleService: SalaryStructureRuleService,
    private readonly toastr: ToastrService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['structureId'] && this.structureId) {
      this.load();
    }
  }

  load(): void {
    this.loading = true;
    this.ruleService.getAll(this.structureId).subscribe({
      next: (response) => {
        this.assigned = response.data;
        this.loading = false;
        this.loadAvailable();
      },
      error: (err) => {
        this.loading = false;
        this.toastr.error(err.error?.message || 'Unable to load assigned salary rules.');
      },
    });
  }

  private loadAvailable(): void {
    this.ruleService.getAvailable(this.structureId).subscribe({
      next: (response) => (this.available = response.data),
      error: (err) => this.toastr.error(err.error?.message || 'Unable to load available salary rules.'),
    });
  }

  describeValue(rule: SalaryStructureRule): string {
    if (rule.calculationType === SalaryRuleCalculationType.FixedAmount && rule.fixedAmount !== null) {
      return rule.fixedAmount.toFixed(2);
    }
    if (rule.calculationType === SalaryRuleCalculationType.Percentage && rule.percentage !== null) {
      const base = PERCENTAGE_BASE_OPTIONS.find((x) => x.value === rule.percentageBase)?.label ?? '';
      return `${rule.percentage}% of ${base}`;
    }
    return '-';
  }

  typeLabel(type: SalaryRuleCategoryType): string {
    return categoryTypeLabel(type);
  }

  typeBadgeClass(type: SalaryRuleCategoryType): string {
    return categoryTypeBadgeClass(categoryTypeLabel(type));
  }

  calculationLabel(rule: SalaryStructureRule): string {
    return CALCULATION_TYPE_OPTIONS.find((x) => x.value === rule.calculationType)?.label ?? '-';
  }

  assign(): void {
    if (!this.selectedRuleId) return;

    this.saving = true;
    this.ruleService.assign(this.structureId, this.selectedRuleId, this.companyId).subscribe({
      next: () => {
        this.saving = false;
        this.selectedRuleId = '';
        this.toastr.success('Salary rule assigned.');
        this.load();
      },
      error: (err) => {
        this.saving = false;
        this.toastr.error(err.error?.message || 'Unable to assign salary rule.');
      },
    });
  }

  toggleActive(rule: SalaryStructureRule): void {
    this.ruleService.update(this.structureId, rule.id, this.companyId, !rule.isActive).subscribe({
      next: () => this.load(),
      error: (err) => this.toastr.error(err.error?.message || 'Unable to update salary rule assignment.'),
    });
  }

  remove(rule: SalaryStructureRule): void {
    if (!confirm(`Remove ${rule.salaryRuleName} from this structure?`)) return;

    this.ruleService.remove(this.structureId, rule.id).subscribe({
      next: () => {
        this.toastr.success('Salary rule removed.');
        this.load();
      },
      error: (err) => this.toastr.error(err.error?.message || 'Unable to remove salary rule.'),
    });
  }
}
