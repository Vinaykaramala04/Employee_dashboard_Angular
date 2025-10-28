import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Employee } from '../Models/Employee';
import { EmployeeService } from '../Service/EmployeeService';
import { Department } from '../Models/Department';
import { DepartmentService } from '../Service/department-service';
import { AuthService } from '../Service/auth-service';
import { ImageService } from '../Service/image.service';

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee.html',
  styleUrl: './employee.css'
})
export class EmployeeComponent implements OnInit {
  employees: Employee[] = [];
  selectedEmployee: Employee | null = null;
  showForm = false;
  showDetails = false;
  selectedFile?: File;
  departments: Department[] = [];
  role: string | null = null;
  currentEmployeeId: number = 0;
  


  constructor(
    private employeeService: EmployeeService,
    private departmentService: DepartmentService,
    private authService: AuthService,
    private router: Router,
    public imageService: ImageService
  ) {}

  ngOnInit(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    
    this.role = this.authService.getRole();
    this.currentEmployeeId = Number(this.authService.getEmployeeId());
    
    console.log('Current role:', this.role);
    console.log('Current employee ID:', this.currentEmployeeId);
    console.log('Token exists:', !!this.authService.getToken());
    
    this.loadEmployees();
    this.loadDepartments();
  }
onApprove(id: number): void {
  this.employeeService.approveEmployee(id).subscribe({
    next: () => {
      const employee = this.employees.find(emp => emp.employeeId === id);
      if (employee?.email) {
        const approvedEmails = JSON.parse(localStorage.getItem('approvedEmployees') || '[]');
        approvedEmails.push(employee.email);
        localStorage.setItem('approvedEmployees', JSON.stringify(approvedEmails));
      }
      this.loadEmployees();
    },
    error: (err) => console.error('Error approving employee', err),
  });
}

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }
loadDepartments(): void {
  this.departmentService.getDepartments().subscribe({
    next: (data) => this.departments = data,
    error: (err) => console.error('Error loading departments', err)
  });
}
  loadEmployees(): void {
    // If user is Developer or Tester, only load their own profile
    if (this.role === 'Developer' || this.role === 'Tester') {
      this.employeeService.getEmployeeById(this.currentEmployeeId).subscribe({
        next: (employee) => {
          this.employees = employee.isActive ? [employee] : [];
        },
        error: (err) => {
          console.error('Error fetching own profile', err);
          if (err.status === 403) {
            alert('Access denied. Please log in again.');
            this.authService.logout();
            this.router.navigate(['/login']);
          }
        }
      });
    } else {
      // Admin, HR, Manager can see all employees
      this.employeeService.getEmployees().subscribe({
        next: (data) => {
          this.employees = data.filter(emp => emp.isActive === true);
        },
        error: (err) => {
          console.error('Error fetching employees', err);
          if (err.status === 403) {
            alert('Access denied. Please log in again.');
            this.authService.logout();
            this.router.navigate(['/login']);
          }
        },
      });
    }
  }

  onNew(): void {
    this.selectedEmployee = {
      employeeId: 0,
      name: '',
      email: '',
      phone: '',
      salary: 0,
      dateOfJoining: new Date().toISOString().split('T')[0],
      availabilityStatus: 'Available',
      departmentId: 1,   
    
      roleId: undefined,
      profileImagePath: '',
      isActive: true,
    };
    this.showForm = true;
  }

  onEdit(employee: Employee): void {
    this.selectedEmployee = { ...employee };

    // convert ISO date → yyyy-MM-dd for date input
    if (this.selectedEmployee.dateOfJoining) {
      this.selectedEmployee.dateOfJoining =
        this.selectedEmployee.dateOfJoining.split('T')[0];
    }
    if (this.selectedEmployee.dateOfBirth) {
      this.selectedEmployee.dateOfBirth =
        this.selectedEmployee.dateOfBirth.split('T')[0];
    }
    if (this.selectedEmployee.availableFrom) {
      this.selectedEmployee.availableFrom =
        this.selectedEmployee.availableFrom.split('T')[0];
    }

    this.showDetails = false;
    this.showForm = true;
  }

  onDelete(id: number): void {
    if (confirm('Are you sure you want to delete this employee?')) {
      this.employeeService.deleteEmployee(id).subscribe({
        next: () => {
          this.loadEmployees();
          this.closeDetails();
        },
        error: (err) => console.error('Error deleting employee', err),
      });
    }
  }

  onSave(): void {
  if (!this.selectedEmployee) return;

if (this.selectedEmployee.employeeId === 0) {
  this.employeeService.addEmployee(this.selectedEmployee, this.selectedFile).subscribe({
    next: () => { this.loadEmployees(); this.showForm = false; this.selectedEmployee = null; },
    error: (err) => console.error('Error adding employee', err),
  });
} else {
  this.employeeService.updateEmployee(this.selectedEmployee.employeeId, this.selectedEmployee, this.selectedFile).subscribe({
    next: () => { this.loadEmployees(); this.showForm = false; this.selectedEmployee = null; },
    error: (err) => console.error('Error updating employee', err),
  });
}

}

  onCancel(): void {
    this.showForm = false;
    this.selectedEmployee = null;
    this.selectedFile = undefined;
  }

  onEmployeeClick(employee: Employee): void {
    this.selectedEmployee = { ...employee };
    this.showDetails = true;
  }

  closeDetails(): void {
    this.showDetails = false;
    this.selectedEmployee = null;
  }

  // Role-based permission methods
  canAddEmployee(): boolean {
    return false; // No manual employee addition - only through approval
  }

  canEditEmployee(employee: Employee): boolean {
    // Only allow employees to edit their own profile
    return employee.employeeId === this.currentEmployeeId;
  }

  canDeleteEmployee(employee: Employee): boolean {
    // Admin, HR, Manager can delete employees (but not their own profile)
    if (this.role === 'Admin' || this.role === 'HR' || this.role === 'Manager') {
      return employee.employeeId !== this.currentEmployeeId;
    }
    return false;
  }

  canViewSalary(): boolean {
    return this.role === 'Admin' || this.role === 'HR';
  }

  canViewAllEmployees(): boolean {
    return this.role === 'Admin' || this.role === 'HR' || this.role === 'Manager';
  }

  isOwnProfile(employee: Employee): boolean {
    return employee.employeeId === this.currentEmployeeId;
  }

  goBackToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }


}
