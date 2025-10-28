import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth-service';

export interface ClaimAttachment {
  attachmentId: number;
  claimId: number;
  filePath: string;
}

@Injectable({
  providedIn: 'root'
})
export class ClaimAttachmentService {
  private apiUrl = 'https://localhost:7247/api/ClaimAttachment';

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  // Get all attachments
  getAllAttachments(): Observable<ClaimAttachment[]> {
    return this.http.get<ClaimAttachment[]>(this.apiUrl, { headers: this.getHeaders() });
  }

  // Get attachment by ID
  getAttachmentById(id: number): Observable<ClaimAttachment> {
    return this.http.get<ClaimAttachment>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }


}