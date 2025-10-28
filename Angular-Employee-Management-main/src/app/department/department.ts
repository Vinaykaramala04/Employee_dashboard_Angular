import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Department } from '../Models/Department';
import { DepartmentService } from '../Service/department-service';
import { AuthService } from '../Service/auth-service';
import { EmployeeService } from '../Service/EmployeeService';

@Component({
  selector: 'app-department',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './department.html',
  styleUrls: ['./department.css']
})
export class DepartmentComponent implements OnInit {
  departments: Department[] = [];
  selectedDepartment: Department | null = null;
  selectedFile: File | null = null;
  showForm = false;
  showDetails = false;
  role: string | null = null;
  currentEmployeeId: number = 0;
  managerName: string = '';
  currentUserDepartmentId: number = 0;
  cancelForm(): void {
  this.showForm = false;
  this.selectedDepartment = null;
  this.selectedFile = null;
}


  constructor(
    private departmentService: DepartmentService, 
    private router: Router,
    public authService: AuthService,
    private employeeService: EmployeeService
  ) {}

  ngOnInit(): void {
    this.role = this.authService.getRole();
    this.currentEmployeeId = Number(this.authService.getEmployeeId());
    this.loadDepartments();
  }

loadDepartments(): void {
  this.departmentService.getDepartments().subscribe({
    next: (data: Department[]) => {
      if (this.role === 'Developer' || this.role === 'Tester') {
        let userDepartmentId = 1;
        if (this.currentEmployeeId === 6) userDepartmentId = 1;
        if (this.currentEmployeeId === 7) userDepartmentId = 2;
        this.currentUserDepartmentId = userDepartmentId;
        this.departments = data.filter(dept => dept.departmentId === userDepartmentId);
      } else {
        this.departments = data;
        this.employeeService.getEmployees().subscribe({
          next: (employees) => {
            const currentEmployee = employees.find(emp => emp.employeeId === this.currentEmployeeId);
            this.currentUserDepartmentId = currentEmployee?.departmentId || 0;
          },
          error: () => this.currentUserDepartmentId = 0
        });
      }
    },
    error: (err: any) => {
      console.error('Error loading departments:', err);
      this.departments = [];
    }
  });
}


onFileSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files.length > 0) {
    this.selectedFile = input.files[0];
  }
}

  onNew(): void {
    this.selectedDepartment = {
      departmentId: 0,
      name: '',
      managerId: null,
      iconPath: null,
      isActive: true
    };
    this.selectedFile = null;
    this.showDetails = false;
    this.showForm = true;
  }

  onEdit(dept: Department): void {
    this.selectedDepartment = { ...dept };
    this.selectedFile = null;
    this.showDetails = false;
    this.showForm = true;
  }

 onSave(): void {

    console.log("Save clicked ✅");
  if (!this.selectedDepartment) return;

  if (this.selectedDepartment.departmentId === 0) {
    // CREATE
    this.departmentService.createDepartment(this.selectedDepartment, this.selectedFile!).subscribe({
      next: () => {
        this.loadDepartments();
        this.cancelForm();
      },
      error: (err: any) => console.error('Error creating department', err)
    });
  } else {
    // UPDATE
    this.departmentService.updateDepartment(
      this.selectedDepartment.departmentId,
      this.selectedDepartment,
      this.selectedFile!
    ).subscribe({
      next: () => {
        this.loadDepartments();
        this.cancelForm();
      },
      error: (err: any) => console.error('Error updating department', err)
    });
  }
}

onDelete(id: number): void {
  if (confirm('Are you sure you want to delete this department?')) {
    this.departmentService.deleteDepartment(id).subscribe({
      next: () => this.loadDepartments(),
      error: (err: any) => console.error('Error deleting department', err)
    });
  }
}

canAddDepartment(): boolean {
  return this.role === 'Admin' || this.role === 'Manager';
}

canEditDepartment(): boolean {
  return this.role === 'Admin' || this.role === 'Manager';
}

canDeleteDepartment(): boolean {
  return this.role === 'Admin' || this.role === 'Manager';
}

onDepartmentClick(dept: Department): void {
  this.selectedDepartment = { ...dept };
  this.loadManagerName(dept.managerId || null);
  this.showDetails = true;
}

loadManagerName(managerId: number | null): void {
  if (!managerId) {
    this.managerName = 'Not Assigned';
    return;
  }
  
  this.employeeService.getEmployees().subscribe({
    next: (employees) => {
      const manager = employees.find(emp => emp.employeeId === managerId);
      this.managerName = manager ? manager.name : 'Manager Not Found';
    },
    error: (err) => {
      console.error('Error loading manager name', err);
      this.managerName = 'Unable to Load Manager';
    }
  });
}

closeDetails(): void {
  this.showDetails = false;
  this.selectedDepartment = null;
}

getDepartmentSummary(dept: Department): string {
  const managerText = dept.managerId ? `Manager ID: ${dept.managerId}` : 'No manager assigned';
  return `ID: ${dept.departmentId} • ${managerText}`;
}

getDepartmentDescription(dept: Department): string {
  const descriptions: { [key: string]: string } = {
    'IT Department': 'Responsible for technology infrastructure, software development, and technical support across the organization.',
    'HR Department': 'Manages human resources, employee relations, recruitment, and organizational development.',
    'Finance Department': 'Handles financial planning, accounting, budgeting, and financial reporting for the company.',
    'Marketing Department': 'Develops marketing strategies, brand management, and customer engagement initiatives.',
    'Sales Department': 'Manages customer relationships, sales processes, and revenue generation activities.',
    'Operations Department': 'Oversees daily operations, process optimization, and operational efficiency.',
    'Quality Assurance': 'Ensures product and service quality through testing, validation, and quality control processes.'
  };
  
  return descriptions[dept.name] || `The ${dept.name} is responsible for specialized functions within the organization and contributes to overall business objectives.`;
}

isMyDepartment(dept: Department): boolean {
  return dept.departmentId === this.currentUserDepartmentId;
}

goBackToDashboard(): void {
  this.router.navigate(['/dashboard']);
}
}