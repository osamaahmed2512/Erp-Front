import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment.development';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../../shared/Models/api-response';
import { BaseApiResponse } from '../../../shared/Models/base-api-response';
import { PaginatedResponse } from '../../../shared/Models/paginated-response';
import { DropDownDto } from '../../../shared/Models/drop-down-dto';
import { CreateContract } from '../models/create-contract';
import { UpdateContract } from '../models/update-contract';
import { GetContract } from '../models/get-contract';
import { ContractDetails } from '../models/contract-details';

@Injectable({
  providedIn: 'root',
})
export class ContractService {
  private readonly url = `${environment.apiUrl}/Contract`;

  constructor(private readonly http: HttpClient) {}

  create(dto: CreateContract): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(this.url, dto);
  }

  update(dto: UpdateContract, id: string): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.url}/${id}`, dto);
  }
  
  delete(id: string): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.url}/${id}`);
  }

  changeStatus(id: string, status: string): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.url}/${id}/status`, { params: new HttpParams().set('status', status) });
  }

  getById(id: string): Observable<BaseApiResponse<ContractDetails>> {
    return this.http.get<BaseApiResponse<ContractDetails>>(`${this.url}/${id}`);
  }

  getAll(pageIndex = 1, pageSize = 10, search = '', companyId = '', status = ''): Observable<PaginatedResponse<GetContract>> {
    let params = new HttpParams().set('PageIndex', pageIndex).set('PageSize', pageSize);
    if (search.trim()) params = params.set('Search', search.trim());
    if (companyId) params = params.set('CompanyId', companyId);
    if (status) params = params.set('Status', status);
    return this.http.get<PaginatedResponse<GetContract>>(this.url, { params });
  }

  getDropdown(employeeId = ''): Observable<DropDownDto[]> {
    let params = new HttpParams();
    if (employeeId) params = params.set('employeeId', employeeId);
    return this.http.get<DropDownDto[]>(`${this.url}/dropdown`, { params });
  }
}
