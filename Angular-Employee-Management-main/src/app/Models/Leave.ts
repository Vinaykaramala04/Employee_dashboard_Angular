export interface Employee {
  employeeId: number;
  name: string;
  email: string;
  role: string;   // role as string
}

export interface Leave {
  leaveId?: number;
  employeeId: number;
  type: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  isActive: boolean;
  employee?: Employee;
  approvedBy?: Employee;
  approvedDate?: string;
}
