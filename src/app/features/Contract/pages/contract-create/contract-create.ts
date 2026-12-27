import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil } from 'rxjs';
import { CreatePageComponent } from '../../../../shared/components/create-page.component/create-page.component';
import { ValidationMessage } from '../../../../shared/components/validation-message/validation-message';
import { ContractService } from '../../Services/contract.service';
import { EmployeeService } from '../../../Employee/services/employee-service';
import { SalaryStructureService } from '../../../SalaryStructure/Services/salary-structure.service';
import { AccessStore } from '../../../../Core/services/access-store.service';
import { DepartementService } from '../../../../Core/services/departement-service';
import { DropDownDto } from '../../../../shared/Models/drop-down-dto';
import { EmployeeListDto } from '../../../Employee/model/employee-list-dto';
import { CreateContract } from '../../models/create-contract';
import { CONTRACT_TYPE_OPTIONS, EMPLOYMENT_TYPE_OPTIONS, ContractType, EmploymentType } from '../../models/contract-options';

@Component({
  selector: 'app-contract-create',
  imports: [CreatePageComponent, ReactiveFormsModule, FormsModule, CommonModule, ValidationMessage],
  templateUrl: './contract-create.html',
})
export class ContractCreate implements OnInit, OnDestroy {
  form!: FormGroup;
  isSaving = false;
  isSuperAdmin = false;
  companies: DropDownDto[] = [];
  employees: EmployeeListDto[] = [];
  structures: DropDownDto[] = [];
  loadingEmployees = false;
  companyId = '';

  readonly contractTypes = CONTRACT_TYPE_OPTIONS;
  readonly employmentTypes = EMPLOYMENT_TYPE_OPTIONS;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private contractService: ContractService,
    private employeeService: EmployeeService,
    private salaryStructureService: SalaryStructureService,
    private accessStore: AccessStore,
    private compSer: DepartementService,
    private router: Router,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.isSuperAdmin = this.accessStore.isSystemUser();
    this.buildForm();

    if (this.isSuperAdmin) {
      this.loadCompanies();
    } else {
      this.companyId = this.accessStore.selectedCompanyId() ?? '';
      this.loadCompanyLookups();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private buildForm(): void {
    this.form = new FormGroup({
      employeeId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      salaryStructureId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      type: new FormControl<ContractType>(ContractType.Permanent, { nonNullable: true }),
      employmentType: new FormControl<EmploymentType>(EmploymentType.FullTime, { nonNullable: true }),
      startDate: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      endDate: new FormControl(''),
      probationEndDate: new FormControl(''),
      noticePeriodDays: new FormControl<number | null>(null, [Validators.min(0), Validators.max(3650)]),
      basicSalary: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
      salaryEffectiveFrom: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    });
  }

  onCompanyChange(companyId: string): void {
    this.companyId = companyId;
    this.form.patchValue({ employeeId: '', salaryStructureId: '' });
    this.loadCompanyLookups();
  }

  private loadCompanyLookups(): void {
    this.loadEmployees();
    this.loadStructures();
  }

  private loadStructures(): void {
    this.structures = [];
    if (!this.companyId) return;

    this.salaryStructureService.getDropdown(this.companyId).pipe(takeUntil(this.destroy$)).subscribe({
      next: (items) => (this.structures = items),
      error: (err) => this.toastr.error(err.error?.message || 'Unable to load salary structures.'),
    });
  }

  private loadCompanies(): void {
    this.compSer.getDropDown().pipe(takeUntil(this.destroy$)).subscribe({
      next: (companies: DropDownDto[]) => (this.companies = companies),
      error: () => this.toastr.error('Unable to load companies.'),
    });
  }

  private loadEmployees(): void {
    this.employees = [];
    if (!this.companyId) return;

    this.loadingEmployees = true;
    this.employeeService.getAll(1, 50, '', this.companyId).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        this.employees = response.data;
        this.loadingEmployees = false;
      },
      error: (err) => {
        this.loadingEmployees = false;
        this.toastr.error(err.error?.message || 'Unable to load employees.');
      },
    });
  }

  save(): void {
    if (this.form.invalid || (this.isSuperAdmin && !this.companyId)) {
      this.form.markAllAsTouched();
      if (this.isSuperAdmin && !this.companyId) this.toastr.error('Select a company first.');
      return;
    }

    const raw = this.form.getRawValue();

    const dto: CreateContract = {
      employeeId: raw.employeeId,
      salaryStructureId: raw.salaryStructureId,
      startDate: raw.startDate,
      endDate: raw.endDate || null,
      probationEndDate: raw.probationEndDate || null,
      noticePeriodDays: raw.noticePeriodDays,
      type: raw.type,
      employmentType: raw.employmentType,
      salary: {
        basicSalary: raw.basicSalary,
        effectiveFrom: raw.salaryEffectiveFrom,
        effectiveTo: null,
      },
    };

    this.isSaving = true;
    this.contractService.create(dto).subscribe({
      next: () => {
        this.isSaving = false;
        this.toastr.success('Contract created.');
        this.router.navigate(['/contracts']);
      },
      error: (err) => {
        this.isSaving = false;
        this.toastr.error(err.error?.message ?? 'Unable to create contract.');
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/contracts']);
  }
}
