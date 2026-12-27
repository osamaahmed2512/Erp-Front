import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil } from 'rxjs';
import { UpdatePageComponent } from '../../../../shared/components/update-page.component/update-page.component';
import { ValidationMessage } from '../../../../shared/components/validation-message/validation-message';
import { ContractService } from '../../Services/contract.service';
import { SalaryStructureService } from '../../../SalaryStructure/Services/salary-structure.service';
import { DropDownDto } from '../../../../shared/Models/drop-down-dto';
import { UpdateContract } from '../../models/update-contract';
import { CONTRACT_STATUS_OPTIONS, CONTRACT_TYPE_OPTIONS, EMPLOYMENT_TYPE_OPTIONS, ContractType, EmploymentType } from '../../models/contract-options';
import { ContractSalaryService } from '../../Services/contract-salary.service';
import { ContractSalary } from '../../models/ContractSalary';
import { LucideAngularModule, Pencil, Trash2 } from 'lucide-angular';
import { CreateContractSalary } from '../../models/create-contract';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-contract-update',
  imports: [UpdatePageComponent, ReactiveFormsModule, FormsModule, CommonModule, ValidationMessage, LucideAngularModule],
  templateUrl: './contract-update.html',
  standalone: true
})
export class ContractUpdate implements OnInit, OnDestroy {
  isSaving = false;
  changingStatus = false;
  form!: FormGroup;
  salaryForm!: FormGroup;
  employeeName = '';
  contractNumber = '';
  currentStatus = '';
  selectedStatus = '';
  structures: DropDownDto[] = [];
  salaries: ContractSalary[] = [];
  addingSalary = false;
  savingSalry = false;
  editingSalaryId: string | null = null;

  readonly contractTypes = CONTRACT_TYPE_OPTIONS;
  readonly employmentTypes = EMPLOYMENT_TYPE_OPTIONS;
  readonly statusOptions = CONTRACT_STATUS_OPTIONS;

  private id = '';
  private readonly destroy$ = new Subject<void>();
  icons = { Trash2, Pencil };
  constructor(
    private contractService: ContractService,
    private salaryStructureService: SalaryStructureService,
    private router: Router,
    private toastr: ToastrService,
    private readonly route: ActivatedRoute,
    private contractSalaryService: ContractSalaryService
  ) { }

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id') ?? '';
    this.buildForm();
    this.buildSalaryForm();
    this.loadContract();
    this.loadContractSalary();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private buildForm(): void {
    this.form = new FormGroup({
      salaryStructureId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      type: new FormControl<ContractType>(ContractType.Permanent, { nonNullable: true }),
      employmentType: new FormControl<EmploymentType>(EmploymentType.FullTime, { nonNullable: true }),
      startDate: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      endDate: new FormControl(''),
      probationEndDate: new FormControl(''),
      noticePeriodDays: new FormControl<number | null>(null, [Validators.min(0), Validators.max(3650)]),
    });
  }
  private buildSalaryForm(): void {
    this.salaryForm = new FormGroup({
      basicSalary: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
      effectiveFrom: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      effectiveTo: new FormControl<string | null>(null)
    })
  }

  private loadContract(): void {
    this.contractService.getById(this.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        const data = response.data;
        this.employeeName = data.employeeName;
        this.contractNumber = data.contractNumber;
        this.currentStatus = data.status;
        this.selectedStatus = data.status;
        this.loadStructures(data.companyId);
        this.form.patchValue(
          {
            salaryStructureId: data.salaryStructureId ?? '',
            type: data.type,
            employmentType: data.employmentType,
            startDate: data.startDate?.substring(0, 10),
            endDate: data.endDate?.substring(0, 10) ?? '',
            probationEndDate: data.probationEndDate ?? '',
            noticePeriodDays: data.noticePeriodDays,
          },
          { emitEvent: false }
        );
      },
      error: (error) => this.toastr.error(error.error?.message || 'Unable to load contract.'),
    });
  }
  private loadContractSalary(): void {
    this.contractSalaryService.getAll(this.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        this.salaries = response;
      },
      error: (err) => this.toastr.error(err.error?.message || 'Unable to load contract salary.'),
    })
  }

  private loadStructures(companyId: string): void {
    this.salaryStructureService.getDropdown(companyId).pipe(takeUntil(this.destroy$)).subscribe({
      next: (items) => (this.structures = items),
      error: (err) => this.toastr.error(err.error?.message || 'Unable to load salary structures.'),
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();

    const dto: UpdateContract = {
      salaryStructureId: raw.salaryStructureId,
      startDate: raw.startDate,
      endDate: raw.endDate || null,
      probationEndDate: raw.probationEndDate || null,
      noticePeriodDays: raw.noticePeriodDays,
      type: raw.type,
      employmentType: raw.employmentType,
    };

    this.isSaving = true;
    this.contractService.update(dto, this.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        this.isSaving = false;
        this.toastr.success(response.message);
        this.router.navigate(['/contracts']);
      },
      error: (error) => {
        this.isSaving = false;
        this.toastr.error(error.error?.message || 'Unable to update contract.');
      },
    });
  }

  changeStatus(): void {
    if (!this.selectedStatus) return;

    this.changingStatus = true;
    this.contractService.changeStatus(this.id, this.selectedStatus).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        this.changingStatus = false;
        this.currentStatus = this.selectedStatus;
        this.toastr.success(response.message);
      },
      error: (error) => {
        this.changingStatus = false;
        this.toastr.error(error.error?.message || 'Unable to update contract status.');
      },
    });
  }
  addSalary(): void {
    this.editingSalaryId = null;
    this.salaryForm.reset({
      basicSalary: null,
      effectiveFrom: '',
      effectiveTo: null
    });
    this.addingSalary = true;
  }
  editSalary(salary: ContractSalary): void {
    this.addingSalary = false;
    this.editingSalaryId = salary.id;
    this.salaryForm.reset({
      basicSalary: salary.basicSalary,
      effectiveFrom: salary.effectiveFrom,
      effectiveTo: salary.effectiveTo
    });
  }
  deleteSalary(id: string): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'This salary record will be permanently deleted!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'Cancel',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        this.contractSalaryService.delete(id)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: () => {
              this.toastr.success('Salary deleted successfully');
              this.loadContractSalary();
            },
            error: () => {
              this.toastr.error('Failed to delete salary');
            }
          });
      }
    });
  }
  cancelSalary(): void {
    this.addingSalary = false;
    this.editingSalaryId = null;
    this.salaryForm.reset();
  }

  updateSalary(): void {
  }

  saveSalary() {
    debugger;
    if (this.salaryForm.invalid) {
      this.salaryForm.markAllAsTouched();
      return;
    }
    const dto = this.salaryForm.getRawValue() as CreateContractSalary;
    this.savingSalry = true;
    const salaryId = this.editingSalaryId;
    const req$ = salaryId ? this.contractSalaryService.update(dto, salaryId)
      : this.contractSalaryService.create(dto, this.id);
    req$.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.savingSalry = false;
        this.cancelSalary();
        this.toastr.success(
          salaryId
            ? 'Salary updated successfully'
            : 'Salary added successfully'
        );
        this.loadContractSalary();
      },
      error: (err) => {
        this.savingSalry = false;
        this.toastr.error(err.error?.message || 'unable to save Salary');
      }
    })
  }

  cancel(): void {
    this.router.navigate(['/contracts']);
  }
}
