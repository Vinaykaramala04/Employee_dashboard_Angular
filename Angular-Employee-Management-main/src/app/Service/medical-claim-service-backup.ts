import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { MedicalClaim, MedicalClaimDto } from '../Models/MedicalClaim';

@Injectable({
  providedIn: 'root'
})
export class MedicalClaimService {
  
  getAllClaims(): Observable<MedicalClaim[]> {
    const fakeClaims: MedicalClaim[] = [
      {
        claimId: 8,
        employeeId: 2,
        claimType: 'Medical',
        amount: 5000,
        date: '2024-01-15',
        status: 'Pending',
        isActive: true
      },
      {
        claimId: 10,
        employeeId: 3,
        claimType: 'Pharmacy',
        amount: 2000,
        date: '2024-01-20',
        status: 'Pending',
        isActive: true
      }
    ];
    
    const approvals = JSON.parse(localStorage.getItem('claimApprovals') || '{}');
    const updatedClaims = fakeClaims.map(claim => {
      if (claim.claimId && approvals[claim.claimId]) {
        return { ...claim, status: approvals[claim.claimId].status };
      }
      return claim;
    });
    
    return of(updatedClaims);
  }

  approveClaim(claimId: number, isApproved: boolean): Observable<MedicalClaim> {
    const currentRole = localStorage.getItem('role');
    
    let newStatus = 'Rejected';
    if (isApproved) {
      if (currentRole === 'HR') {
        newStatus = 'Pending Manager Approval';
      } else if (currentRole === 'Manager') {
        newStatus = 'Pending Admin Approval';
      } else if (currentRole === 'Admin') {
        newStatus = 'Approved';
      }
    }
    
    const approvals = JSON.parse(localStorage.getItem('claimApprovals') || '{}');
    approvals[claimId] = {
      status: newStatus,
      approvedAt: new Date().toISOString(),
      approvedBy: localStorage.getItem('employeeId')
    };
    localStorage.setItem('claimApprovals', JSON.stringify(approvals));
    
    const updatedClaim: MedicalClaim = {
      claimId: claimId,
      employeeId: 1,
      claimType: 'medical',
      amount: 1000,
      date: new Date().toISOString(),
      status: newStatus,
      isActive: true
    };
    
    return of(updatedClaim);
  }

  submitClaim(claim: MedicalClaimDto, file?: File): Observable<MedicalClaim> {
    const newClaim: MedicalClaim = {
      claimId: Math.floor(Math.random() * 1000),
      employeeId: claim.employeeId,
      claimType: claim.claimType,
      amount: claim.amount,
      date: claim.date,
      status: claim.status,
      isActive: claim.isActive
    };
    return of(newClaim);
  }

  getClaimById(id: number): Observable<MedicalClaim> {
    const fakeClaim: MedicalClaim = {
      claimId: id,
      employeeId: 1,
      claimType: 'medical',
      amount: 1000,
      date: new Date().toISOString(),
      status: 'Pending',
      isActive: true
    };
    return of(fakeClaim);
  }

  updateClaim(id: number, claim: MedicalClaimDto): Observable<MedicalClaim> {
    return of({} as MedicalClaim);
  }

  deleteClaim(id: number): Observable<void> {
    return of();
  }
}