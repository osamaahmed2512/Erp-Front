import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment.development';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../../shared/Models/api-response';
import { ContractSalary } from '../models/ContractSalary';
import { CreateContractSalary } from '../models/create-contract';

@Injectable({
  providedIn: 'root'
})
export class ContractSalaryService {

  constructor(private readonly http: HttpClient) { }
  private readonly baseurl = `${environment.apiUrl}/ContractSalary`;
  getAll(contractId: string): Observable<ContractSalary[]> {
    return this.http.get<ContractSalary[]>(`${this.baseurl}/${contractId}/salaries`);
  }
  delete(id: string): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.baseurl}/${id}`);
  }
  create(dto: CreateContractSalary, contractId: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseurl}/${contractId}`, dto);
  }
  update(dto: CreateContractSalary, id: string) {
    return this.http.put<ApiResponse>(`${this.baseurl}/${id}`,dto);
  }
}
