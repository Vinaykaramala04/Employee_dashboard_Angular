import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Leave } from '../Models/Leave';


@Injectable({
  providedIn: 'root'
})
export class LeaveService {
  private apiUrl = 'https://localhost:7247/api/Leave';

  constructor(private http: HttpClient) {}

  // Get all leaves (Admin/Manager/HR)
  getAllLeaves(): Observable<Leave[]> {
    return this.http.get<Leave[]>(this.apiUrl);
  }

  // Get employee’s own leaves
  getLeavesByEmployeeId(employeeId: number): Observable<Leave[]> {
    return this.http.get<Leave[]>(`${this.apiUrl}/employee/${employeeId}`);
  }

  // Get single leave
  getLeaveById(id: number): Observable<Leave> {
    return this.http.get<Leave>(`${this.apiUrl}/${id}`);
  }

  // Apply for leave
  applyLeave(leave: Leave): Observable<Leave> {
    return this.http.post<Leave>(this.apiUrl, leave);
  }

  // Approve leave
  approveLeave(id: number): Observable<Leave> {
    return this.http.put<Leave>(`${this.apiUrl}/${id}/approve`, {});
  }

  // Reject leave
  rejectLeave(id: number): Observable<Leave> {
    return this.http.put<Leave>(`${this.apiUrl}/${id}/reject`, {});
  }

  // Delete leave
  deleteLeave(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Get leaves by date (with optional employee filter)
  getByDate(date: string, employeeId?: number | null): Observable<any[]> {
    let url = `${this.apiUrl}/bydate?date=${encodeURIComponent(date)}`;
    if (employeeId) {
      url += `&employeeId=${employeeId}`;
    }
    console.log('Leave API URL:', url);
    return this.http.get<any[]>(url);
  }

  // Get leaves by date and employee (kept for backward compatibility)
  getByDateAndEmployee(date: string, employeeId: number): Observable<any[]> {
    return this.getByDate(date, employeeId);
  }
}
