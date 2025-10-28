import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { Employee } from '../Models/Employee';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'https://localhost:7247/api/Token';

  constructor(private http: HttpClient) {}



 login(email: string, password: string): Observable<any> {
  const body = { email, password };
  return this.http.post<any>(`${this.apiUrl}/login`, body, {
    headers: { 'Content-Type': 'application/json' }
  });
}



register(employee: Employee, file?: File): Observable<any> {
  const formData = new FormData();
  formData.append('Name', employee.name);
  formData.append('Email', employee.email);
  formData.append('Phone', employee.phone);
  formData.append('Salary', employee.salary.toString());
  formData.append('DateOfJoining', new Date().toISOString());
  formData.append('AvailabilityStatus', 'Pending'); 
  formData.append('IsActive', 'false');
  if (file) formData.append('ProfileImage', file, file.name);

  return this.http.post('https://localhost:7247/api/Employee', formData);
}


saveUserData(response: any): void {
  if (!response || !response.token) return;
  
  // Save the token
  localStorage.setItem('token', response.token);
  
  try {
    // Decode JWT token to extract user data
    const tokenPayload = JSON.parse(atob(response.token.split('.')[1]));
    console.log('Decoded token payload:', tokenPayload);
    
    // Extract data from JWT claims
    const role = tokenPayload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || '';
    const email = tokenPayload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] || '';
    const employeeId = tokenPayload['EmployeeId'] || tokenPayload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || '';
    
    // Save extracted data
    localStorage.setItem('role', role);
    localStorage.setItem('email', email);
    localStorage.setItem('employeeId', String(employeeId));
    
    console.log('Extracted - Role:', role);
    console.log('Extracted - Email:', email);
    console.log('Extracted - EmployeeId:', employeeId);
    
  } catch (error) {
    console.error('Error decoding JWT token:', error);
  }
}

getUserRole(): string | null {
  const role = localStorage.getItem('role');
  return role ? role : null;
}
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getRole(): string | null {
    return localStorage.getItem('role');
  }

  getEmail(): string | null {
    return localStorage.getItem('email');
  }

  getEmployeeId(): string | null {
    return localStorage.getItem('employeeId');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('email');
    localStorage.removeItem('employeeId');
    // Clear any other stored data
    localStorage.removeItem('employeeRequests');
    console.log('User logged out - all data cleared');
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-password`, { email });
  }

  changePassword(currentPassword: string, newPassword: string): Observable<any> {
    const employeeId = this.getEmployeeId();
    const token = this.getToken();
    
    const body = {
      employeeId: employeeId || '',
      oldPassword: currentPassword,
      newPassword: newPassword
    };
    
    return this.http.post(`https://localhost:7247/api/Login/change-password`, body, {
      headers: {
        'Authorization': token || '',
        'Content-Type': 'application/json'
      }
    });
  }
}
