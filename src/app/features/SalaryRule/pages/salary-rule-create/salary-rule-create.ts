import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil } from 'rxjs';
import { CreatePageComponent } from '../../../../shared/components/create-page.component/create-page.component';
import { SalaryRuleForm } from '../../components/salary-rule-form/salary-rule-form';
import { buildSalaryRuleForm, toSalaryRulePayload } from '../../components/salary-rule-form/salary-rule-form.builder';
import { SalaryRuleService } from '../../Services/salary-rule.service';
import { SalaryRuleCategoryService } from '../../../SalaryRuleCategory/Services/salary-rule-category.service';
import { WorkentrytypeService } from '../../../WorkEntryType/services/workentrytype.service';
import { AccessStore } from '../../../../Core/services/access-store.service';
import { DepartementService } from '../../../../Core/services/departement-service';
import { DropDownDto } from '../../../../shared/Models/drop-down-dto';
import { CreateSalaryRule } from '../../models/create-salary-rule';

@Component({
  selector: 'app-salary-rule-create',
  imports: [CreatePageComponent, SalaryRuleForm],
  templateUrl: './salary-rule-create.html',
})
export class SalaryRuleCreate implements OnInit, OnDestroy {
  ruleForm!: FormGroup;
  isSaving = false;
  isSuperAdmin = false;
  companies: DropDownDto[] = [];
  categories: DropDownDto[] = [];
  workEntryTypes: DropDownDto[] = [];

  private readonly destroy$ = new Subject<void>();

  constructor(
    private salaryRuleService: SalaryRuleService,
    private categoryService: SalaryRuleCategoryService,
    private workEntryTypeService: WorkentrytypeService,
    private accessStore: AccessStore,
    private compSer: DepartementService,
    private router: Router,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.isSuperAdmin = this.accessStore.isSystemUser();
    this.ruleForm = buildSalaryRuleForm(this.isSuperAdmin);

    if (this.isSuperAdmin) {
      this.loadCompanies();
      this.ruleForm.get('companyId')!.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((companyId) => {
        this.ruleForm.patchValue({ categoryId: '', workEntryTypeId: '' }, { emitEvent: false });
        this.loadLookups(companyId);
      });
    } else {
      this.loadLookups(this.accessStore.selectedCompanyId());
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadCompanies(): void {
    this.compSer.getDropDown().pipe(takeUntil(this.destroy$)).subscribe({
      next: (companies: DropDownDto[]) => (this.companies = companies),
      error: () => this.toastr.error('Unable to load companies.'),
    });
  }

  private loadLookups(companyId: string | null): void {
    this.categories = [];
    this.workEntryTypes = [];
    if (!companyId) return;

    this.categoryService.getDropdown(companyId).pipe(takeUntil(this.destroy$)).subscribe({
      next: (items) => (this.categories = items),
      error: (err) => this.toastr.error(err.error?.message || 'Unable to load categories.'),
    });

    this.workEntryTypeService.getAll(1, 50, '', companyId).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) =>
        (this.workEntryTypes = response.data.filter((x) => x.isActive).map((x) => ({ id: x.id, name: x.name }))),
      error: (err) => this.toastr.error(err.error?.message || 'Unable to load work entry types.'),
    });
  }

  save(): void {
    if (this.ruleForm.invalid) {
      this.ruleForm.markAllAsTouched();
      return;
    }

    const companyId = this.isSuperAdmin
      ? (this.ruleForm.get('companyId')!.value as string)
      : this.accessStore.selectedCompanyId();

    if (!companyId) {
      this.toastr.error('Select a company first.');
      return;
    }

    const dto: CreateSalaryRule = toSalaryRulePayload(this.ruleForm, companyId);

    this.isSaving = true;

    if (this.isSuperAdmin && this.accessStore.selectedCompanyId() !== companyId) {
      this.accessStore.initialize(companyId).subscribe({
        next: () => this.createRule(dto),
        error: (err) => {
          this.isSaving = false;
          this.toastr.error(err.error?.message ?? 'Unable to select company.', 'Create Salary Rule Failed');
        },
      });
      return;
    }

    this.createRule(dto);
  }

  private createRule(dto: CreateSalaryRule): void {
    this.salaryRuleService.create(dto).subscribe({
      next: () => {
        this.isSaving = false;
        this.toastr.success('Salary rule created.');
        this.router.navigate(['/salary-rule']);
      },
      error: (err) => {
        this.isSaving = false;
        this.toastr.error(err.error?.message ?? 'Unable to create salary rule.');
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/salary-rule']);
  }
}
