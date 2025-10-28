export interface Project {
  projectId?: number;
  projectName: string;
  description?: string;
  startDate: string;   // ISO date string
  endDate?: string;
  status: string;
  thumbnailPath?: string;
  departmentId: number;
  departmentName?: string;
  isActive: boolean;
  createdById?: number;
  approvedById?: number;
  approvedDate?: string;
  isApproved: boolean;
  assignedEmployeeIds: number[];
}
