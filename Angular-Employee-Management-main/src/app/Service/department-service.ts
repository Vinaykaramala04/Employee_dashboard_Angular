import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Department } from '../Models/Department';

@Injectable({
  providedIn: 'root'
})
export class DepartmentService {
  private apiUrl = 'https://localhost:7247/api/Department';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `${token}`
    });
  }

  getDepartments(): Observable<Department[]> {
    return this.http.get<Department[]>(this.apiUrl, { headers: this.getHeaders() });
  }

  getDepartment(id: number): Observable<Department> {
    return this.http.get<Department>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }

  createDepartment(dept: Department, file?: File): Observable<Department> {
    const formData = new FormData();
    formData.append('Name', dept.name);
    if (dept.managerId) formData.append('ManagerId', dept.managerId.toString());
    formData.append('IsActive', dept.isActive.toString());
    if (file) formData.append('IconFile', file);

    return this.http.post<Department>(this.apiUrl, formData, { headers: this.getHeaders() });
  }

  updateDepartment(id: number, dept: Department, file?: File): Observable<Department> {
    const formData = new FormData();
    formData.append('Name', dept.name);
    if (dept.managerId) formData.append('ManagerId', dept.managerId.toString());
    formData.append('IsActive', dept.isActive.toString());
    if (dept.iconPath) formData.append('IconPath', dept.iconPath);
    if (file) formData.append('IconFile', file);

    return this.http.put<Department>(`${this.apiUrl}/${id}`, formData, { headers: this.getHeaders() });
  }

  deleteDepartment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }
}
