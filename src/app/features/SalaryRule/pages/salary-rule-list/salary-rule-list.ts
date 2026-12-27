import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';
import { DataTable } from '../../../../shared/components/data-table/data-table';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { CompanyFilter } from '../../../../shared/components/company-filter/company-filter';
import { TableColumn } from '../../../../shared/Models/table-column.interface';
import { PaginatedResponse } from '../../../../shared/Models/paginated-response';
import { AccessStore } from '../../../../Core/services/access-store.service';
import { SalaryRuleService } from '../../Services/salary-rule.service';
import { GetSalaryRule } from '../../models/get-salary-rule';
import {
  CALCULATION_TYPE_OPTIONS,
  PERCENTAGE_BASE_OPTIONS,
  SalaryRuleCalculationType,
} from '../../models/salary-rule-options';
import { categoryTypeBadgeClass, categoryTypeLabel } from '../../../SalaryRuleCategory/models/salary-rule-category-options';

interface SalaryRuleRow extends GetSalaryRule {
  typeLabel: string;
  calculation: string;
  value: string;
  workEntry: string;
}

@Component({
  selector: 'app-salary-rule-list',
  imports: [DataTable, PageHeader, CompanyFilter],
  templateUrl: './salary-rule-list.html',
})
export class SalaryRuleList implements OnInit, OnDestroy {
  totalItems = 0;
  currentPage = 1;
  pageSize = 10;
  hasPreviousPage = false;
  hasNextPage = false;
  loading = false;
  rows: SalaryRuleRow[] = [];
  searchTerm = '';
  selectedCompanyId = '';

  private readonly searchSubject = new Subject<string>();
  private readonly destroy$ = new Subject<void>();

  columns: TableColumn[] = [
    { key: 'id', label: 'ID', hidden: true },
    { key: 'sequence', label: 'Seq' },
    { key: 'name', label: 'Name' },
    { key: 'code', label: 'Code' },
    { key: 'categoryName', label: 'Category' },
    { key: 'typeLabel', label: 'Type', badge: true, badgeClass: categoryTypeBadgeClass },
    { key: 'calculation', label: 'Calculation' },
    { key: 'value', label: 'Value' },
    { key: 'workEntry', label: 'Work Entry Type' },
    { key: 'companyName', label: 'Company Name' },
    { key: 'status', label: 'Status' },
  ];

  constructor(
    private router: Router,
    private salaryRuleService: SalaryRuleService,
    private toastr: ToastrService,
    readonly access: AccessStore
  ) {}

  ngOnInit(): void {
    this.load();
    this.searchSubject
      .pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((search) => {
        this.searchTerm = search;
        this.currentPage = 1;
        this.load();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  load(): void {
    this.loading = true;
    this.salaryRuleService
      .getAll(this.currentPage, this.pageSize, this.searchTerm, this.selectedCompanyId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: PaginatedResponse<GetSalaryRule>) => {
          this.rows = response.data.map((rule) => this.toRow(rule));
          this.totalItems = response.totalCount;
          this.pageSize = response.pageSize;
          this.currentPage = response.pageIndex;
          this.hasPreviousPage = response.hasPreviousPage;
          this.hasNextPage = response.hasNextPage;
          this.loading = false;
        },
        error: (err) => {
          this.loading = false;
          this.toastr.error(err.error?.message || 'Unable to load salary rules.');
        },
      });
  }

  private toRow(rule: GetSalaryRule): SalaryRuleRow {
    const calculation = CALCULATION_TYPE_OPTIONS.find((x) => x.value === rule.calculationType)?.label ?? '-';
    const baseLabel = PERCENTAGE_BASE_OPTIONS.find((x) => x.value === rule.percentageBase)?.label ?? '';

    let value = '-';
    if (rule.calculationType === SalaryRuleCalculationType.FixedAmount && rule.fixedAmount !== null) {
      value = rule.fixedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    } else if (rule.calculationType === SalaryRuleCalculationType.Percentage && rule.percentage !== null) {
      value = `${rule.percentage}% of ${baseLabel}`;
    } else if (rule.calculationType === SalaryRuleCalculationType.WorkEntry && rule.percentage !== null) {
      value = `${rule.percentage}% of ${baseLabel}`;
    }

    return {
      ...rule,
      typeLabel: categoryTypeLabel(rule.categoryType),
      calculation,
      value,
      workEntry: rule.workEntryTypeName ?? '-',
    };
  }

  onAdd(): void {
    this.router.navigate(['/salary-rule/add']);
  }

  handleSearch(search: string): void {
    this.searchSubject.next(search.trim());
  }

  filterCompany(companyId: string): void {
    this.selectedCompanyId = companyId;
    this.currentPage = 1;
    this.load();
  }

  onEdit(id: string): void {
    this.router.navigate(['/salary-rule/update', id]);
  }

  onDelete(id: string): void {
    const item = this.rows.find((x) => x.id === id);
    if (!confirm(`Are you sure you want to delete ${item?.name ?? 'this salary rule'}?`)) return;

    this.salaryRuleService.delete(id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        this.toastr.success(response.message);
        if (this.rows.length === 1 && this.currentPage > 1) this.currentPage--;
        this.load();
      },
      error: (err) => this.toastr.error(err.error?.message || 'Unable to delete salary rule.'),
    });
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.load();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.load();
  }
}
