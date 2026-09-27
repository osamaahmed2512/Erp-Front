import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment.development';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../../shared/Models/api-response';
import { BaseApiResponse } from '../../../shared/Models/base-api-response';
import { PaginatedResponse } from '../../../shared/Models/paginated-response';
import { DropDownDto } from '../../../shared/Models/drop-down-dto';
import { CreateSalaryRule } from '../models/create-salary-rule';
import { UpdateSalaryRule } from '../models/update-salary-rule';
import { GetSalaryRule } from '../models/get-salary-rule';

@Injectable({
  providedIn: 'root',
})
export class SalaryRuleService {
  private readonly url = `${environment.apiUrl}/SalaryRule`;

  constructor(private readonly http: HttpClient) {}

  create(dto: CreateSalaryRule): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(this.url, dto);
  }

  update(dto: UpdateSalaryRule, id: string): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.url}/${id}`, dto);
  }

  delete(id: string): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.url}/${id}`);
  }

  getById(id: string): Observable<BaseApiResponse<GetSalaryRule>> {
    return this.http.get<BaseApiResponse<GetSalaryRule>>(`${this.url}/${id}`);
  }

  getAll(pageIndex = 1, pageSize = 10, search = '', companyId = ''): Observable<PaginatedResponse<GetSalaryRule>> {
    let params = new HttpParams().set('PageIndex', pageIndex).set('PageSize', pageSize);
    if (search.trim()) params = params.set('Search', search.trim());
    if (companyId) params = params.set('CompanyId', companyId);
    return this.http.get<PaginatedResponse<GetSalaryRule>>(this.url, { params });
  }

  getDropdown(companyId: string): Observable<DropDownDto[]> {
    return this.http.get<DropDownDto[]>(`${this.url}/dropdown`, { params: new HttpParams().set('companyId', companyId) });
  }
}
