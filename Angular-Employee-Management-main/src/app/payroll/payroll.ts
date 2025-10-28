import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Payroll, PayrollDto, PayrollSearchDto } from '../Models/Payroll';
import { PayrollService } from '../Service/payroll-service';
import { AuthService } from '../Service/auth-service';
import { EmployeeService } from '../Service/EmployeeService';

@Component({
  selector: 'app-payroll',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payroll.html',
  styleUrls: ['./payroll.css']
})
export class PayrollComponent implements OnInit {
  // Three sections for different dashboards
  ownPayrolls: Payroll[] = []; // User's own payrolls
  pendingPayrolls: Payroll[] = []; // Payrolls to approve
  approvedPayrolls: Payroll[] = []; // Approved payrolls (for admin)
  
  selectedPayroll: PayrollDto | null = null;
  showForm = false;
  role: string | null = null;
  currentEmployeeId: number = 0;
  employees: any[] = [];
  employeeNames: { [key: number]: string } = {};
  employeeEmails: { [key: number]: string } = {};
  employeeRoles: { [key: number]: string } = {};
  activeTab: 'create' | 'own' | 'pending' | 'approved' = 'create';

  constructor(
    private payrollService: PayrollService,
    private authService: AuthService,
    private employeeService: EmployeeService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.role = this.authService.getRole();
    this.currentEmployeeId = Number(this.authService.getEmployeeId());
    this.loadPayrolls();
    
    // Set default tab based on role
    if (this.role === 'HR') {
      this.activeTab = 'create';
    } else if (this.role === 'Manager' || this.role === 'Admin') {
      this.activeTab = 'pending';
    }
  }

  loadPayrolls(): void {
    console.log('Loading payrolls for role:', this.role);
    this.payrollService.getAllPayrolls().subscribe({
      next: (data) => {
        console.log('Loaded payrolls:', data);
        
        // Separate payrolls based on role and status
        this.ownPayrolls = data.filter(payroll => payroll.employeeId === this.currentEmployeeId);
        
        if (this.role === 'HR') {
          // HR sees payrolls they created that are pending
          this.pendingPayrolls = data.filter(payroll => 
            payroll.status === 'Pending' || payroll.status === 'PendingManager'
          );
        } else if (this.role === 'Manager') {
          // Manager sees payrolls pending manager approval
          this.pendingPayrolls = data.filter(payroll => 
            payroll.status === 'Pending' || payroll.status === 'PendingManager'
          );
        } else if (this.role === 'Admin') {
          // Admin sees payrolls pending admin approval
          this.pendingPayrolls = data.filter(payroll => 
            payroll.status === 'PendingAdmin'
          );
          // Admin also sees all approved payrolls
          this.approvedPayrolls = data.filter(payroll => 
            payroll.status === 'Approved' || payroll.status === 'Rejected'
          );
        }
        
        this.loadEmployeeNames();
      },
      error: (err) => {
        console.error('Error loading payrolls', err);
      }
    });
  }

  loadEmployeeNames(): void {
    this.employeeService.getEmployees().subscribe({
      next: (employees) => {
        this.employees = employees;
        employees.forEach(emp => {
          this.employeeNames[emp.employeeId] = emp.name;
          this.employeeEmails[emp.employeeId] = emp.email;
          this.employeeRoles[emp.employeeId] = this.getRoleFromId(emp.employeeId);
        });
        console.log('Loaded employee data:', this.employeeNames, this.employeeEmails, this.employeeRoles);
      },
      error: (err) => {
        console.log('Could not load employee data, using fallback');
        // Keep existing fallback logic
      }
    });
  }

  onNew(): void {
    this.selectedPayroll = {
      employeeId: 0, // Let HR select the employee
      month: new Date().toISOString().substring(0, 7), // YYYY-MM
      baseSalary: 0,
      deductions: 0,
      netSalary: 0,
      status: 'Pending',
      isActive: true
    };
    this.showForm = true;
  }

  onSave(): void {
    if (!this.selectedPayroll) return;

    // Calculate net salary
    this.selectedPayroll.netSalary = this.selectedPayroll.baseSalary - this.selectedPayroll.deductions;
    
    console.log('Creating payroll with data:', this.selectedPayroll);

    this.payrollService.createPayroll(this.selectedPayroll).subscribe({
      next: (result) => {
        console.log('Payroll created successfully:', result);
        this.loadPayrolls();
        this.showForm = false;
        this.selectedPayroll = null;
        alert('Payroll created successfully!');
      },
      error: (err) => {
        console.error('Full error details:', err);
        console.error('Error status:', err.status);
        console.error('Error message:', err.error);
        alert('Error creating payroll. Check console for details.');
      }
    });
  }

  onApprove(payrollId: number): void {
    this.payrollService.approvePayroll(payrollId, true).subscribe({
      next: (result) => {
        this.loadPayrolls();
        
        // Show different messages based on role and result status
        if (result.status === 'Approved') {
          alert('🎉 Payroll Approved Successfully! The salary has been processed and credited.');
        } else if (result.status === 'PendingAdmin') {
          alert('Payroll approved and sent to Admin for final approval!');
        } else {
          alert('Payroll processed successfully!');
        }
      },
      error: (err) => {
        console.error('Error approving payroll', err);
        alert('Error approving payroll: ' + (err.error?.message || err.message));
      }
    });
  }

  sendSalaryCreditedNotification(payroll: any): void {
    // This would typically send a notification to the employee
    // For now, we'll just log it
    console.log(`Notification: Salary of $${payroll?.netSalary} has been credited to ${this.getEmployeeNameFromResult(payroll)}'s account`);
    
    // In a real application, you would call a notification service here
    // this.notificationService.sendSalaryCreditedNotification(payroll.employeeId, payroll.netSalary);
  }

  onReject(payrollId: number): void {
    this.payrollService.approvePayroll(payrollId, false).subscribe({
      next: () => {
        this.loadPayrolls();
        alert('Payroll rejected successfully!');
      },
      error: (err) => {
        console.error('Error rejecting payroll', err);
        alert('Error rejecting payroll: ' + (err.error?.message || err.message));
      }
    });
  }

  onCancel(): void {
    this.showForm = false;
    this.selectedPayroll = null;
  }

  canCreatePayroll(): boolean {
    return this.role === 'HR';
  }

  canApprove(payroll: Payroll): boolean {
    // Don't show buttons for already processed payrolls
    if (payroll.status === 'Approved' || payroll.status === 'Rejected') {
      return false;
    }
    
    // Manager and Admin can approve any pending payroll
    if (this.role === 'Manager' || this.role === 'Admin') {
      return true;
    }
    
    return false;
  }

  getEmployeeName(employeeId: number): string {
    return `Employee ${employeeId}`;
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'PendingManager': return 'bg-warning';
      case 'PendingAdmin': return 'bg-info';
      case 'Approved': return 'bg-success';
      case 'Rejected': return 'bg-danger';
      case 'Processed': return 'bg-primary';
      case 'Paid': return 'bg-success';
      default: return 'bg-secondary';
    }
  }



  switchTab(tab: 'create' | 'own' | 'pending' | 'approved'): void {
    this.activeTab = tab;
    if (tab === 'create') {
      this.onNew();
    }
  }

  getCurrentPayrolls(): Payroll[] {
    switch (this.activeTab) {
      case 'own': return this.ownPayrolls;
      case 'pending': return this.pendingPayrolls;
      case 'approved': return this.approvedPayrolls;
      default: return [];
    }
  }

  getEmployeeNameFromResult(payroll: Payroll): string {
    return this.employeeNames[payroll.employeeId] || `Employee ${payroll.employeeId}`;
  }

  getEmployeeRoleFromResult(payroll: Payroll): string {
    return this.employeeRoles[payroll.employeeId] || this.getRoleFromId(payroll.employeeId);
  }

  getEmployeeEmailFromResult(payroll: Payroll): string {
    return this.employeeEmails[payroll.employeeId] || `employee${payroll.employeeId}@company.com`;
  }

  getRoleFromId(employeeId: number): string {
    // Get role from current user if it's their payroll
    if (employeeId === this.currentEmployeeId && this.role) {
      return this.role;
    }
    
    // Simple role mapping based on employee ID patterns
    if (employeeId <= 2) return 'Admin';
    if (employeeId <= 4) return 'HR';
    if (employeeId <= 6) return 'Manager';
    if (employeeId <= 8) return 'Developer';
    return 'Tester';
  }

  goBackToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}