import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { EmployeeRequest } from '../Models/EmployeeRequest';

@Injectable({
  providedIn: 'root'
})
export class EmployeeRequestService {
  private apiUrl = 'https://localhost:7247/api/Employee';

  constructor(private http: HttpClient) {}

  submitRequest(request: EmployeeRequest, profileFile?: File, resumeFile?: File): Observable<any> {
    // Since backend requires auth, store locally until admin can create them
    const existingRequests = JSON.parse(localStorage.getItem('employeeRequests') || '[]');
    const newRequest = {
      ...request,
      requestId: Date.now(),
      profileImagePath: profileFile ? URL.createObjectURL(profileFile) : undefined,
      resumePath: resumeFile ? URL.createObjectURL(resumeFile) : undefined
    };
    existingRequests.push(newRequest);
    localStorage.setItem('employeeRequests', JSON.stringify(existingRequests));
    
    return new Observable(observer => {
      setTimeout(() => {
        observer.next({ success: true });
        observer.complete();
      }, 500);
    });
  }

  getPendingRequests(): Observable<any[]> {
    // Get from localStorage since backend requires auth
    const requests = JSON.parse(localStorage.getItem('employeeRequests') || '[]');
    const pendingRequests = requests.filter((req: any) => req.status === 'Pending');
    
    return new Observable(observer => {
      setTimeout(() => {
        observer.next(pendingRequests);
        observer.complete();
      }, 300);
    });
  }

  approveRequest(requestId: number): Observable<any> {
    // Update localStorage and create actual employee
    const requests = JSON.parse(localStorage.getItem('employeeRequests') || '[]');
    const requestIndex = requests.findIndex((req: any) => req.requestId === requestId);
    
    if (requestIndex !== -1) {
      const request = requests[requestIndex];
      
      // Remove from pending requests
      requests.splice(requestIndex, 1);
      localStorage.setItem('employeeRequests', JSON.stringify(requests));
      
      // Mark invite as used in localStorage (simulate backend call)
      const invites = JSON.parse(localStorage.getItem('employeeInvites') || '[]');
      const inviteIndex = invites.findIndex((inv: any) => inv.email === request.email);
      if (inviteIndex !== -1) {
        invites[inviteIndex].status = 'Used';
        localStorage.setItem('employeeInvites', JSON.stringify(invites));
      }
      
      // Now create the actual employee via authenticated API
      const formData = new FormData();
      formData.append('name', request.name);
      formData.append('email', request.email);
      formData.append('phone', request.phone);
      if (request.alternatePhone) formData.append('alternatePhone', request.alternatePhone);
      if (request.address) formData.append('address', request.address);
      if (request.city) formData.append('city', request.city);
      if (request.state) formData.append('state', request.state);
      if (request.zipCode) formData.append('zipCode', request.zipCode);
      if (request.dateOfBirth) formData.append('dateOfBirth', request.dateOfBirth);
      if (request.gender) formData.append('gender', request.gender);
      if (request.maritalStatus) formData.append('maritalStatus', request.maritalStatus);
      if (request.emergencyContactName) formData.append('emergencyContactName', request.emergencyContactName);
      if (request.emergencyContactPhone) formData.append('emergencyContactPhone', request.emergencyContactPhone);
      if (request.emergencyContactRelation) formData.append('emergencyContactRelation', request.emergencyContactRelation);
      if (request.education) formData.append('education', request.education);
      if (request.experience) formData.append('experience', request.experience);
      if (request.previousCompany) formData.append('previousCompany', request.previousCompany);
      if (request.skills) formData.append('skills', request.skills);
      if (request.expectedSalary) formData.append('expectedSalary', request.expectedSalary.toString());
      if (request.availableFrom) formData.append('availableFrom', request.availableFrom);
      if (request.resumePath) formData.append('resumePath', request.resumePath);
      formData.append('salary', request.expectedSalary?.toString() || '50000');
      formData.append('dateOfJoining', new Date().toISOString().split('T')[0]);
      formData.append('availabilityStatus', 'Available');
      formData.append('departmentId', request.departmentId.toString());
      formData.append('roleId', this.getRoleId(request.requestedRole || 'Developer').toString());
      formData.append('isActive', 'true');
      
      // Create employee first, then create login credentials
      return this.http.post(`${this.apiUrl}`, formData).pipe(
        map((employeeResponse: any) => {
          // After employee is created, create login credentials
          const loginData = {
            email: request.email,
            password: request.password, // In production, this should be hashed
            employeeId: employeeResponse.employeeId,
            roleId: this.getRoleId(request.requestedRole || 'Developer')
          };
          
          // Create login entry (simulate API call)
          this.createLoginCredentials(loginData);
          
          return employeeResponse;
        })
      );
    }
    
    return new Observable(observer => {
      observer.error('Request not found');
    });
  }

  private getRoleId(roleName: string): number {
    const roleMap: { [key: string]: number } = {
      'Admin': 1,
      'HR': 2,
      'Manager': 3,
      'Developer': 4,
      'Tester': 5
    };
    return roleMap[roleName] || 4;
  }

  private createLoginCredentials(loginData: any): void {
    // In a real application, this would be an API call to create login credentials
    // For now, we'll simulate this by calling the login API
    const loginApiUrl = 'https://localhost:7247/api/Login/register';
    
    const registerData = {
      email: loginData.email,
      password: loginData.password,
      employeeId: loginData.employeeId,
      roleId: loginData.roleId
    };
    
    this.http.post(loginApiUrl, registerData).subscribe({
      next: () => console.log('Login credentials created successfully'),
      error: (err) => console.error('Error creating login credentials', err)
    });
  }

  rejectRequest(requestId: number, reason: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${requestId}/reject`, { reason });
  }
}