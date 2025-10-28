import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MedicalClaim, MedicalClaimDto } from '../Models/MedicalClaim';

@Injectable({
  providedIn: 'root'
})
export class MedicalClaimService {
  private apiUrl = 'https://localhost:7247/api/MedicalClaim';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `${token}`,
      'Content-Type': 'application/json'
    });
  }
  
  getAllClaims(): Observable<MedicalClaim[]> {
    return this.http.get<MedicalClaim[]>(this.apiUrl, { headers: this.getHeaders() });
  }

  approveClaim(claimId: number, isApproved: boolean): Observable<any> {
    return this.http.put(`${this.apiUrl}/${claimId}/approve?isApproved=${isApproved}`, {}, { headers: this.getHeaders() });
  }

  submitClaim(claim: MedicalClaimDto, file?: File): Observable<any> {
    if (file) {
      // Use FormData when file is present
      const formData = new FormData();
      formData.append('EmployeeId', claim.employeeId.toString());
      formData.append('ClaimType', claim.claimType);
      formData.append('Amount', claim.amount.toString());
      formData.append('Date', claim.date);
      formData.append('Status', claim.status);
      formData.append('IsActive', claim.isActive.toString());
      formData.append('AttachmentFile', file, file.name);
      
      const token = localStorage.getItem('token');
      const headers = new HttpHeaders({
        'Authorization': `${token}`
      });
      
      return this.http.post(this.apiUrl, formData, { headers });
    } else {
      // Use JSON when no file
      return this.http.post(this.apiUrl, claim, { headers: this.getHeaders() });
    }
  }

  getClaimById(id: number): Observable<MedicalClaim> {
    return this.http.get<MedicalClaim>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }

  updateClaim(id: number, claim: MedicalClaimDto): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, claim, { headers: this.getHeaders() });
  }

  deleteClaim(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }

  uploadAttachment(claimId: number, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.apiUrl}/${claimId}/attachment`, formData, { headers: this.getHeaders() });
  }
}