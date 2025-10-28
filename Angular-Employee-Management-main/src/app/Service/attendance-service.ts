import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Attendance } from '../Models/Attendance';

@Injectable({
  providedIn: 'root'
})
export class AttendanceService {
  private apiUrl = 'https://localhost:7247/api/Attendance';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `${token}`
    });
  }

  getAll(): Observable<Attendance[]> {
    return this.http.get<Attendance[]>(this.apiUrl);
  }

  getById(id: number): Observable<Attendance> {
    return this.http.get<Attendance>(`${this.apiUrl}/${id}`);
  }

  create(attendance: Partial<Attendance>): Observable<Attendance> {
    return this.http.post<Attendance>(this.apiUrl, attendance);
  }

  update(id: number, attendance: Partial<Attendance>): Observable<Attendance> {
    return this.http.put<Attendance>(`${this.apiUrl}/${id}`, attendance);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getByDate(date: string): Observable<any[]> {
    const url = `${this.apiUrl}/bydate?date=${encodeURIComponent(date)}`;
    console.log('Attendance API URL:', url);
    return this.http.get<any[]>(url, { headers: this.getHeaders() });
  }

  getByDateAndEmployee(date: string, employeeId: number): Observable<any[]> {
    const url = `${this.apiUrl}/bydate?date=${encodeURIComponent(date)}&employeeId=${employeeId}`;
    console.log('Attendance API URL:', url);
    return this.http.get<any[]>(url, { headers: this.getHeaders() });
  }
}
