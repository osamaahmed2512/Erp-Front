import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment.development';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../../shared/Models/api-response';
import { BaseApiResponse } from '../../../shared/Models/base-api-response';
import { DropDownDto } from '../../../shared/Models/drop-down-dto';
import { SalaryStructureRule } from '../models/salary-structure-rule';

@Injectable({
  providedIn: 'root',
})
export class SalaryStructureRuleService {
  constructor(private readonly http: HttpClient) {}

  private url(structureId: string): string {
    return `${environment.apiUrl}/SalaryStructure/${structureId}/Rules`;
  }

  getAll(structureId: string): Observable<BaseApiResponse<SalaryStructureRule[]>> {
    return this.http.get<BaseApiResponse<SalaryStructureRule[]>>(this.url(structureId));
  }

  getAvailable(structureId: string): Observable<BaseApiResponse<DropDownDto[]>> {
    return this.http.get<BaseApiResponse<DropDownDto[]>>(`${this.url(structureId)}/available`);
  }

  assign(structureId: string, salaryRuleId: string, companyId: string, isActive = true): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(this.url(structureId), { salaryRuleId, companyId, isActive });
  }

  update(structureId: string, id: string, companyId: string, isActive: boolean): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.url(structureId)}/${id}`, { companyId, isActive });
  }

  remove(structureId: string, id: string): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.url(structureId)}/${id}`);
  }
}
