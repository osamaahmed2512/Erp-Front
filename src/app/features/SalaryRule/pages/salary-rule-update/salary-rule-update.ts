import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil } from 'rxjs';
import { UpdatePageComponent } from '../../../../shared/components/update-page.component/update-page.component';
import { SalaryRuleForm } from '../../components/salary-rule-form/salary-rule-form';
import { buildSalaryRuleForm, toSalaryRulePayload } from '../../components/salary-rule-form/salary-rule-form.builder';
import { SalaryRuleService } from '../../Services/salary-rule.service';
import { SalaryRuleCategoryService } from '../../../SalaryRuleCategory/Services/salary-rule-category.service';
import { WorkentrytypeService } from '../../../WorkEntryType/services/workentrytype.service';
import { AccessStore } from '../../../../Core/services/access-store.service';
import { DepartementService } from '../../../../Core/services/departement-service';
import { DropDownDto } from '../../../../shared/Models/drop-down-dto';
import { UpdateSalaryRule } from '../../models/update-salary-rule';

@Component({
  selector: 'app-salary-rule-update',
  imports: [UpdatePageComponent, SalaryRuleForm],
  templateUrl: './salary-rule-update.html',
})
export class SalaryRuleUpdate implements OnInit, OnDestroy {
  isSaving = false;
  isSuperAdmin = false;
  companies: DropDownDto[] = [];
  categories: DropDownDto[] = [];
  workEntryTypes: DropDownDto[] = [];
  ruleForm!: FormGroup;

  private id = '';
  private loaded = false;
  private readonly destroy$ = new Subject<void>();

  constructor(
    private salaryRuleService: SalaryRuleService,
    private categoryService: SalaryRuleCategoryService,
    private workEntryTypeService: WorkentrytypeService,
    private accessStore: AccessStore,
    private compSer: DepartementService,
    private router: Router,
    private toastr: ToastrService,
    private readonly route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id') ?? '';
    this.isSuperAdmin = this.accessStore.isSystemUser();
    this.ruleForm = buildSalaryRuleForm(this.isSuperAdmin);
    this.loadRule();

    if (this.isSuperAdmin) {
      this.loadCompanies();
      this.ruleForm.get('companyId')!.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((companyId) => {
        if (!this.loaded) return;
        this.ruleForm.patchValue({ categoryId: '', workEntryTypeId: '' }, { emitEvent: false });
        this.loadLookups(companyId);
      });
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadRule(): void {
    this.salaryRuleService.getById(this.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        const data = response.data;
        // Set the calculation type first so the dependent controls get their validators before values are patched.
        this.ruleForm.controls['calculationType'].setValue(data.calculationType);
        this.ruleForm.patchValue(
          {
            name: data.name,
            code: data.code,
            categoryId: data.categoryId,
            sequence: data.sequence,
            fixedAmount: data.fixedAmount,
            percentage: data.percentage,
            percentageBase: data.percentageBase,
            workEntryTypeId: data.workEntryTypeId ?? '',
            companyId: data.companyId,
            isActive: data.isActive,
          },
          { emitEvent: false }
        );
        this.ruleForm.updateValueAndValidity();
        this.loaded = true;
        this.loadLookups(data.companyId);
      },
      error: (error) => this.toastr.error(error.error?.message || 'Unable to load salary rule.'),
    });
  }

  private loadCompanies(): void {
    this.compSer.getDropDown().pipe(takeUntil(this.destroy$)).subscribe({
      next: (data: DropDownDto[]) => (this.companies = data),
      error: (error) => this.toastr.error(error.error?.message || 'Unable to load companies.'),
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

    const companyId = (this.isSuperAdmin
      ? this.ruleForm.getRawValue().companyId
      : this.accessStore.selectedCompanyId()) as string;
    if (!companyId) {
      this.toastr.error('Select a company first.');
      return;
    }

    const dto: UpdateSalaryRule = toSalaryRulePayload(this.ruleForm, companyId);

    this.isSaving = true;
    this.salaryRuleService.update(dto, this.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        this.isSaving = false;
        this.toastr.success(response.message);
        this.router.navigate(['/salary-rule']);
      },
      error: (error) => {
        this.isSaving = false;
        this.toastr.error(error.error?.message || 'Unable to update salary rule.');
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/salary-rule']);
  }
}
