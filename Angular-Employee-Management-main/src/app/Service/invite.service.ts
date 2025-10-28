import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface CreateInviteDto {
  email: string;
  roleId: number;
  departmentId: number;
}

export interface InviteResponse {
  inviteId: number;
  email: string;
  inviteCode: string;
  roleName: string;
  departmentName: string;
  createdDate: string;
  expiryDate: string;
  status: string;
}

export interface ValidateInviteDto {
  email: string;
  inviteCode: string;
}

@Injectable({
  providedIn: 'root'
})
export class InviteService {
  private apiUrl = 'https://localhost:7247/api/invite';

  constructor(private http: HttpClient) {}

  createInvite(invite: CreateInviteDto): Observable<any> {
    return this.http.post(`${this.apiUrl}/create`, invite).pipe(
      map((response: any) => {
        // Store invite locally for filtering
        const invites = JSON.parse(localStorage.getItem('employeeInvites') || '[]');
       
        localStorage.setItem('employeeInvites', JSON.stringify(invites));
        return response;
      })
    );
  }

  getAllInvites(): Observable<InviteResponse[]> {
    return this.http.get<InviteResponse[]>(`${this.apiUrl}/all`).pipe(
      map((invites: InviteResponse[]) => {
        const approvedEmails = JSON.parse(localStorage.getItem('approvedEmployees') || '[]');
        return invites.filter(invite => !approvedEmails.includes(invite.email));
      })
    );
  }

  markInviteAsApproved(email: string): void {
    const approvedEmails = JSON.parse(localStorage.getItem('approvedEmployees') || '[]');
    if (!approvedEmails.includes(email)) {
      approvedEmails.push(email);
      localStorage.setItem('approvedEmployees', JSON.stringify(approvedEmails));
    }
  }

  validateInvite(data: ValidateInviteDto): Observable<any> {
    return this.http.post(`${this.apiUrl}/validate`, data);
  }
}