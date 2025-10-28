export interface MedicalClaim {
  claimId?: number;
  employeeId: number;
  claimType: string;
  amount: number;
  date: string;
  status: string;
  isActive: boolean;
  approvedById?: number;
  approvedDate?: string;
  // Employee details for display
  employee?: {
    employeeId: number;
    name: string;
    email: string;
    role: string;
  };
}

export interface MedicalClaimDto {
  employeeId: number;
  claimType: string;
  amount: number;
  date: string;
  status: string;
  isActive: boolean;
}

export interface ClaimAttachmentDto {
  claimId: number;
  file?: File;
  filePath?: string;
}