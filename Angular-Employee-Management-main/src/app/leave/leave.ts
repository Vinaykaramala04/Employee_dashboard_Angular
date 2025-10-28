import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LeaveService } from '../Service/leave-service';
import { AuthService } from '../Service/auth-service';
import { EmployeeService } from '../Service/EmployeeService';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Leave } from '../Models/Leave';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-leave',
  imports: [CommonModule, FormsModule],
  standalone: true,
  templateUrl: './leave.html',
  styleUrl: './leave.css'
})
export class LeaveComponent implements OnInit {
  leaves: Leave[] = [];
  role: string = '';
  employeeId!: number;
  searchDate: string = '';
  employees: any[] = [];
  selectedEmployeeId: number | null = null;
  showEmployeeLeaves = false;
  selectedEmployeeLeaveList: Leave[] = [];
  showLeaveDetails = false;
  selectedLeave: Leave | null = null;
  
  // Organized leave data
  myLeaves: Leave[] = [];
  pendingRequests: Leave[] = [];
  approvedLeaves: Leave[] = [];
  activeCard: string = 'apply'; // 'apply', 'requests', 'approved'

  // Form model
  newLeave: Leave = {
    employeeId: 0,
    type: '',
    startDate: '',
    endDate: '',
    reason: '',
    status: 'Pending',
    isActive: true
  };

  constructor(
    private leaveService: LeaveService, 
    private auth: AuthService, 
    private router: Router,
    private employeeService: EmployeeService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.role = localStorage.getItem('role') ?? '';
    this.employeeId = Number(this.auth.getEmployeeId());

    this.loadLeaves();
    this.newLeave.employeeId = this.employeeId;
    
    if (this.role === 'Admin' || this.role === 'Manager' || this.role === 'HR') {
      this.loadEmployees();
    }
  }

  loadLeaves() {
    this.leaveService.getAllLeaves().subscribe({
      next: (data) => {
        this.leaves = data;
        this.organizeLeaves();
      },
      error: (err) => console.error('Error loading leaves', err)
    });
  }
  
  organizeLeaves() {
    // My own leaves
    this.myLeaves = this.leaves.filter(leave => leave.employeeId === this.employeeId);
    
    // Pending requests from other employees (for HR/Manager)
    if (this.role === 'HR' || this.role === 'Manager') {
      this.pendingRequests = this.leaves.filter(leave => 
        leave.employeeId !== this.employeeId && 
        leave.status === 'Pending Manager/HR Approval'
      );
    } else if (this.role === 'Admin') {
      this.pendingRequests = this.leaves.filter(leave => 
        leave.employeeId !== this.employeeId && 
        leave.status === 'Pending Admin Approval'
      );
    } else {
      this.pendingRequests = [];
    }
    
    // Approved leaves from all employees (for viewing)
    this.approvedLeaves = this.leaves.filter(leave => leave.status === 'Approved');
  }

  applyLeave() {
    this.newLeave.startDate = this.newLeave.startDate?.toString().split('T')[0];
    this.newLeave.endDate = this.newLeave.endDate?.toString().split('T')[0];

    if (this.role === 'Developer' || this.role === 'Tester') {
      this.newLeave.status = 'Pending Manager/HR Approval';
    } else if (this.role === 'Manager' || this.role === 'HR') {
      this.newLeave.status = 'Pending Admin Approval';
    }

    this.leaveService.applyLeave(this.newLeave).subscribe({
      next: (response) => {
        alert('Leave applied successfully!');
        this.resetForm();
        this.loadLeaves();
      },
      error: (err) => {
        console.error('Error applying leave:', err);
        alert('Error applying leave. Please try again.');
      }
    });
  }
  
  setActiveCard(card: string) {
    this.activeCard = card;
  }

  approve(id: number) {
    this.leaveService.approveLeave(id).subscribe(() => {
      alert('Leave approved successfully!');
      this.loadLeaves();
    });
  }

  reject(id: number) {
    this.leaveService.rejectLeave(id).subscribe(() => {
      alert('Leave rejected successfully!');
      this.loadLeaves();
    });
  }

  resetForm() {
    this.newLeave = {
      employeeId: this.employeeId,
      type: '',
      startDate: '',
      endDate: '',
      reason: '',
      status: 'Pending Manager/HR Approval', // Default status
      isActive: true
    };
  }

  loadEmployees(): void {
    this.employeeService.getEmployees().subscribe({
      next: (data) => {
        this.employees = data.filter(emp => emp.isActive).map(emp => ({
          ...emp,
          roleId: emp.roleId || this.assignDefaultRole(emp.employeeId)
        }));
        console.log('Loaded employees with roles:', this.employees);
      },
      error: (err) => console.error('Error loading employees', err)
    });
  }

  assignDefaultRole(employeeId: number): number {
    // Assign roles based on employee ID pattern or other logic
    // This is a fallback when roleId is not available from API
    if (employeeId === 1) return 1; // Admin
    if (employeeId === 2) return 2; // HR
    if (employeeId === 3) return 3; // Manager
    if (employeeId % 2 === 0) return 4; // Developer
    return 5; // Tester
  }

  onSearch(): void {
    if (!this.searchDate) {
      this.loadLeaves();
      return;
    }

    // Get auth token
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });

    // Use the exact format from your backend API
    const apiUrl = 'https://localhost:7247/api/Leave';
    const searchUrl = `${apiUrl}/bydate?date=${this.searchDate}` + 
                     (this.selectedEmployeeId ? `&employeeId=${this.selectedEmployeeId}` : '');
    
    console.log('Leave Search URL:', searchUrl);
    
    this.http.get<any[]>(searchUrl, { headers }).subscribe({
      next: (data) => {
        console.log('Leave search results:', data);
        this.leaves = data || [];
      },
      error: (err) => {
        console.error('Leave search error:', err);
        this.loadLeaves();
      }
    });
  }

  clearSearch(): void {
    this.searchDate = '';
    this.selectedEmployeeId = null;
    this.loadLeaves();
  }

  isDeveloperOrTester(employeeId: number): boolean {
    // Check if the employee is Developer or Tester
    const employee = this.employees.find(emp => emp.employeeId === employeeId);
    if (employee) {
      const roleName = this.getRoleName(employee.roleId);
      return roleName === 'Developer' || roleName === 'Tester';
    }
    return false;
  }

  getRoleName(roleId?: number): string {
    if (!roleId) return 'Employee';
    const roleMap: { [key: number]: string } = {
      1: 'Admin',
      2: 'HR',
      3: 'Manager', 
      4: 'Developer',
      5: 'Tester'
    };
    return roleMap[roleId] || 'Employee';
  }

  getRoleByEmployeeId(employeeId: number): string {
    // Direct role mapping based on current user roles in the system
    const roleMapping: { [key: number]: string } = {
      1: 'Admin',
      2: 'HR', 
      3: 'Manager'
    };
    
    if (roleMapping[employeeId]) {
      return roleMapping[employeeId];
    }
    
    // For other employees, alternate between Developer and Tester
    return employeeId % 2 === 0 ? 'Developer' : 'Tester';
  }

  canApproveLeave(leave: Leave): boolean {
    // Admin can approve Manager/HR leaves
    if (this.role === 'Admin' && leave.status === 'Pending Admin Approval') {
      return true;
    }
    
    // Manager and HR can approve Developer/Tester leaves
    if ((this.role === 'Manager' || this.role === 'HR') && 
        leave.status === 'Pending Manager/HR Approval' && 
        this.isDeveloperOrTester(leave.employeeId)) {
      return true;
    }
    
    return false;
  }

  getEmployeeName(employeeId: number): string {
    const employee = this.employees.find(emp => emp.employeeId === employeeId);
    return employee ? employee.name : `Employee ${employeeId}`;
  }

  getEmployeeRole(employeeId: number): string {
    // Simple role assignment based on employee ID
    switch (employeeId) {
      case 1: return 'Admin';
      case 2: return 'HR';
      case 3: return 'Manager';
      case 4: return 'Developer';
      case 5: return 'Tester';
      default: return employeeId % 2 === 0 ? 'Developer' : 'Tester';
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'Pending Manager/HR Approval': return 'bg-warning';
      case 'Pending Admin Approval': return 'bg-info';
      case 'Approved': return 'bg-success';
      case 'Rejected': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }

  onEmployeeClick(employee: any): void {
    this.selectedEmployeeId = employee.employeeId;
    this.selectedEmployeeLeaveList = this.leaves.filter(l => l.employeeId === employee.employeeId);
    this.showEmployeeLeaves = true;
  }

  backToEmployeeList(): void {
    this.showEmployeeLeaves = false;
    this.selectedEmployeeId = null;
    this.selectedEmployeeLeaveList = [];
  }

  canApplyLeave(): boolean {
    return this.role !== 'Admin';
  }

  onLeaveClick(leave: Leave): void {
    this.selectedLeave = { ...leave };
    this.showLeaveDetails = true;
  }

  backToLeaveList(): void {
    this.showLeaveDetails = false;
    this.selectedLeave = null;
  }

  approveLeaveDetails(): void {
    if (!this.selectedLeave?.leaveId) return;
    
    this.leaveService.approveLeave(this.selectedLeave.leaveId).subscribe({
      next: () => {
        alert('Leave approved successfully!');
        this.backToLeaveList();
        this.loadLeaves();
        if (this.showEmployeeLeaves) {
          this.selectedEmployeeLeaveList = this.leaves.filter(l => l.employeeId === this.selectedEmployeeId);
        }
      },
      error: (err) => {
        console.error('Error approving leave:', err);
        alert('Error approving leave. Please try again.');
      }
    });
  }

  rejectLeaveDetails(): void {
    if (!this.selectedLeave?.leaveId) return;
    
    this.leaveService.rejectLeave(this.selectedLeave.leaveId).subscribe({
      next: () => {
        alert('Leave rejected successfully!');
        this.backToLeaveList();
        this.loadLeaves();
        if (this.showEmployeeLeaves) {
          this.selectedEmployeeLeaveList = this.leaves.filter(l => l.employeeId === this.selectedEmployeeId);
        }
      },
      error: (err) => {
        console.error('Error rejecting leave:', err);
        alert('Error rejecting leave. Please try again.');
      }
    });
  }

  goBackToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}
