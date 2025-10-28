import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AttendanceService } from '../Service/attendance-service';
import { Attendance } from '../Models/Attendance';
import { AuthService } from '../Service/auth-service';
import { EmployeeService } from '../Service/EmployeeService';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe], 
  templateUrl: './attendance.html',
  styleUrls: ['./attendance.css']
})
export class AttendanceComponent implements OnInit {
  attendances: Attendance[] = [];
  selectedAttendance: Attendance | null = null;
  role: string | null = null;
  employeeId: number = 0;
  searchDate: string = '';
  employees: any[] = [];
  selectedEmployeeId: number | null = null;
  showEmployeeAttendance = false;
  selectedEmployeeAttendances: Attendance[] = [];

  constructor(
    private attendanceService: AttendanceService,
    private authService: AuthService,
    private router: Router,
    private employeeService: EmployeeService,
    private http: HttpClient
  ) {}

ngOnInit(): void {
  this.role = this.authService.getRole();


  const id = this.authService.getEmployeeId();
  this.employeeId = id ? Number(id) : 0;

  if (this.role === 'Admin' || this.role === 'Manager' || this.role === 'HR') {
    this.loadAll();
    this.loadEmployees();
  } else {
    this.loadMine();
  }
}


  loadAll(): void {
    this.attendanceService.getAll().subscribe({
      next: (res) => this.attendances = res,
      error: (err) => console.error('Error loading all attendance', err)
    });
  }

  loadMine(): void {
    // since API doesn’t have /byEmployee/{id}, for now filter after fetching all
    this.attendanceService.getAll().subscribe({
      next: (res) => this.attendances = res.filter(a => a.employeeId === this.employeeId),
      error: (err) => console.error('Error loading my attendance', err)
    });
  }

  onSelect(attendance: Attendance): void {
    this.selectedAttendance = { ...attendance };
  }

  onSave(): void {
    if (!this.selectedAttendance) return;

    if (this.selectedAttendance.attendanceId === 0) {
      this.attendanceService.create(this.selectedAttendance).subscribe({
        next: () => this.reload(),
        error: (err) => console.error('Error creating attendance', err)
      });
    } else {
      this.attendanceService.update(this.selectedAttendance.attendanceId, this.selectedAttendance).subscribe({
        next: () => this.reload(),
        error: (err) => console.error('Error updating attendance', err)
      });
    }
  }

  onDelete(id: number): void {
    if (!confirm('Delete attendance record?')) return;
    this.attendanceService.delete(id).subscribe({
      next: () => this.reload(),
      error: (err) => console.error('Error deleting attendance', err)
    });
  }

  reload(): void {
    this.selectedAttendance = null;
    if (this.role === 'Admin' || this.role === 'Manager' || this.role === 'HR') {
      this.loadAll();
    } else {
      this.loadMine();
    }
  }

  cancelForm(): void {
    this.selectedAttendance = null;
  }

  loadEmployees(): void {
    this.employeeService.getEmployees().subscribe({
      next: (data) => {
        this.employees = data.filter(emp => emp.isActive);
        console.log('Employees loaded:', this.employees);
      },
      error: (err) => console.error('Error loading employees', err)
    });
  }

  onSearch(): void {
    if (!this.searchDate) {
      this.reload();
      return;
    }

    if (this.selectedEmployeeId) {
      this.attendanceService.getByDateAndEmployee(this.searchDate, this.selectedEmployeeId).subscribe({
        next: (data) => {
          this.attendances = data || [];
        },
        error: (err) => {
          console.error('Search error:', err);
          this.reload();
        }
      });
    } else {
      this.attendanceService.getByDate(this.searchDate).subscribe({
        next: (data) => {
          this.attendances = data || [];
        },
        error: (err) => {
          console.error('Search error:', err);
          this.reload();
        }
      });
    }
  }

  clearSearch(): void {
    this.searchDate = '';
    this.selectedEmployeeId = null;
    this.reload();
  }

  onEmployeeClick(employee: any): void {
    this.selectedEmployeeId = employee.employeeId;
    this.selectedEmployeeAttendances = this.attendances.filter(a => a.employeeId === employee.employeeId);
    this.showEmployeeAttendance = true;
  }

  backToEmployeeList(): void {
    this.showEmployeeAttendance = false;
    this.selectedEmployeeId = null;
    this.selectedEmployeeAttendances = [];
  }

  goBackToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  getEmployeeName(employeeId: number | null): string {
    if (!employeeId) return 'Unknown Employee';
    const employee = this.employees.find(emp => emp.employeeId === employeeId);
    console.log('Looking for employee:', employeeId, 'Found:', employee);
    return employee ? employee.name : `Employee ${employeeId}`;
  }
}
