import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Employee } from '../Models/Employee';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private apiUrl = 'https://localhost:7247/api/Employee'; // Adjust if needed

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    console.log('Token being sent:', token ? token.substring(0, 50) + '...' : 'No token');
    return new HttpHeaders({
      'Authorization': `${token}`
    });
  }

  getEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.apiUrl, { headers: this.getHeaders() });
  }

  getEmployeeById(id: number): Observable<Employee> {
    return this.http.get<Employee>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }

 addEmployee(employee: Employee, file?: File): Observable<any> {
  const formData = new FormData();

  formData.append('Name', employee.name);
  formData.append('Email', employee.email);
  formData.append('Phone', employee.phone);
  formData.append('Salary', employee.salary.toString());

  formData.append(
  'DateOfJoining',
  new Date(employee.dateOfJoining).toISOString()
);
  formData.append('AvailabilityStatus', employee.availabilityStatus);
 formData.append(
  'IsActive',
  employee.isActive ? 'true' : 'false'
);
  if (employee.departmentId != null) {
    formData.append('DepartmentId', employee.departmentId.toString());
  }
  if (employee.roleId != null) {
    formData.append('RoleId', employee.roleId.toString());
  }
  if (file) {
    formData.append('ProfileImage', file, file.name);
  }

  return this.http.post(this.apiUrl, formData, { headers: this.getHeaders() });
}

updateEmployee(id: number, employee: Employee, file?: File): Observable<any> {
  const formData = new FormData();

  formData.append('Name', employee.name);
  formData.append('Email', employee.email);
  formData.append('Phone', employee.phone);
  if (employee.alternatePhone) formData.append('AlternatePhone', employee.alternatePhone);
  if (employee.address) formData.append('Address', employee.address);
  if (employee.city) formData.append('City', employee.city);
  if (employee.state) formData.append('State', employee.state);
  if (employee.zipCode) formData.append('ZipCode', employee.zipCode);
  if (employee.dateOfBirth) formData.append('DateOfBirth', employee.dateOfBirth);
  if (employee.gender) formData.append('Gender', employee.gender);
  if (employee.maritalStatus) formData.append('MaritalStatus', employee.maritalStatus);
  if (employee.emergencyContactName) formData.append('EmergencyContactName', employee.emergencyContactName);
  if (employee.emergencyContactPhone) formData.append('EmergencyContactPhone', employee.emergencyContactPhone);
  if (employee.emergencyContactRelation) formData.append('EmergencyContactRelation', employee.emergencyContactRelation);
  if (employee.education) formData.append('Education', employee.education);
  if (employee.experience) formData.append('Experience', employee.experience);
  if (employee.previousCompany) formData.append('PreviousCompany', employee.previousCompany);
  if (employee.skills) formData.append('Skills', employee.skills);
  formData.append('Salary', employee.salary.toString());
  formData.append('DateOfJoining', employee.dateOfJoining);
  formData.append('AvailabilityStatus', employee.availabilityStatus);
  formData.append('IsActive', employee.isActive.toString());

  if (employee.departmentId != null) {
    formData.append('DepartmentId', employee.departmentId.toString());
  }
  if (employee.roleId != null) {
    formData.append('RoleId', employee.roleId.toString());
  }
  if (file) {
    formData.append('ProfileImage', file, file.name);
  }

  return this.http.put(`${this.apiUrl}/${id}`, formData, { headers: this.getHeaders() });
}

// employee.service.ts
approveEmployee(id: number): Observable<any> {
  return this.http.put(`${this.apiUrl}/${id}/approve`, {}, { headers: this.getHeaders() }); 
}

  deleteEmployee(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }
}
