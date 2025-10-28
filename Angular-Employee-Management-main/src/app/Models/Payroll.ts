export interface Payroll {
  payrollId?: number;
  employeeId: number;
  month: string; // "YYYY-MM"
  baseSalary: number;
  deductions: number;
  netSalary: number;
  status: string;
  isActive: boolean;
  approvedById?: number;
  approvedDate?: string;
  employee?: {
    employeeId: number;
    name: string;
    email: string;
    role: string;
  };
}

export interface PayrollDto {
  employeeId: number;
  month: string;
  baseSalary: number;
  deductions: number;
  netSalary: number;
  status: string;
  isActive: boolean;
}

export interface PayrollSearchDto {
  payrollId?: number;
  employeeId: number;
  month: string;
  baseSalary: number;
  deductions: number;
  netSalary: number;
  status: string;
  isActive: boolean;
  approvedById?: number;
  approvedDate?: string;
  employeeName: string;
  employeeEmail: string;
  employeeRole: string;
}