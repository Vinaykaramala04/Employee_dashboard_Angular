import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Project } from '../Models/Project';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private apiUrl = 'https://localhost:7247/api/Project';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `${token}`
    });
  }

  getAll(): Observable<Project[]> {
    return this.http.get<Project[]>(this.apiUrl, { headers: this.getHeaders() });
  }

  getById(id: number): Observable<Project> {
    return this.http.get<Project>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }

  create(project: Project, file?: File): Observable<Project> {
    const formData = this.buildFormData(project, file);
    return this.http.post<Project>(this.apiUrl, formData, { headers: this.getHeaders() });
  }

  update(id: number, project: Project, file?: File): Observable<Project> {
    const formData = this.buildFormData(project, file);
    return this.http.put<Project>(`${this.apiUrl}/${id}`, formData, { headers: this.getHeaders() });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }
  private buildFormData(project: Project, file?: File): FormData {
    const formData = new FormData();

    Object.entries(project).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          value.forEach(v => formData.append(key, v.toString()));
        } else {
          formData.append(key, value.toString());
        }
      }
    });

    if (file) {
      formData.append('Thumbnail', file);
    }

    return formData;
  }
}
