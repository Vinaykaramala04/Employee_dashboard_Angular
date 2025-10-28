import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Payroll, PayrollDto, PayrollSearchDto } from '../Models/Payroll';

@Injectable({
  providedIn: 'root'
})
export class PayrollService {
  private apiUrl = 'https://localhost:7247/api/Payroll';

  constructor(private http: HttpClient) {}

  // Get all payrolls
  getAllPayrolls(): Observable<Payroll[]> {
    return this.http.get<Payroll[]>(this.apiUrl);
  }

  // Get single payroll
  getPayrollById(id: number): Observable<Payroll> {
    return this.http.get<Payroll>(`${this.apiUrl}/${id}`);
  }

  // Create new payroll
  createPayroll(payroll: PayrollDto): Observable<Payroll> {
    return this.http.post<Payroll>(this.apiUrl, payroll);
  }

  // Update payroll
  updatePayroll(id: number, payroll: PayrollDto): Observable<Payroll> {
    return this.http.put<Payroll>(`${this.apiUrl}/${id}`, payroll);
  }

  // Approve/Reject payroll
  approvePayroll(payrollId: number, isApproved: boolean): Observable<Payroll> {
    return this.http.put<Payroll>(`${this.apiUrl}/${payrollId}/approve?isApproved=${isApproved}`, {});
  }

  // Delete payroll
  deletePayroll(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Search payrolls
  searchPayrolls(searchTerm?: string, status?: string, role?: string): Observable<PayrollSearchDto[]> {
    let params = new HttpParams();
    if (searchTerm) params = params.set('searchTerm', searchTerm);
    if (status) params = params.set('status', status);
    if (role) params = params.set('role', role);
    
    return this.http.get<PayrollSearchDto[]>(`${this.apiUrl}/search`, { params });
  }
}