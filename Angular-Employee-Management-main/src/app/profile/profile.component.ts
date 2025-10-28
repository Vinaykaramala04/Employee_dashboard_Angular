import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Employee } from '../Models/Employee';
import { EmployeeService } from '../Service/EmployeeService';
import { AuthService } from '../Service/auth-service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  currentEmployee: Employee | null = null;
  editMode = false;
  changePasswordMode = false;
  selectedFile?: File;
  
  passwordData = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  showCurrentPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;

  constructor(
    private employeeService: EmployeeService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCurrentEmployee();
  }

  loadCurrentEmployee(): void {
    const employeeIdStr = this.authService.getEmployeeId();
    
    if (!employeeIdStr) {
      console.error('No employee ID found in localStorage');
      this.router.navigate(['/login']);
      return;
    }
    
    const employeeId = Number(employeeIdStr);
    
    if (isNaN(employeeId) || employeeId <= 0) {
      console.error('Invalid employee ID:', employeeIdStr);
      this.router.navigate(['/login']);
      return;
    }
    
    this.employeeService.getEmployeeById(employeeId).subscribe({
      next: (employee) => {
        this.currentEmployee = employee;
        // Convert date for form input
        if (this.currentEmployee?.dateOfJoining) {
          this.currentEmployee.dateOfJoining = this.currentEmployee.dateOfJoining.split('T')[0];
        }
        if (this.currentEmployee?.dateOfBirth) {
          this.currentEmployee.dateOfBirth = this.currentEmployee.dateOfBirth.split('T')[0];
        }
        if (this.currentEmployee?.availableFrom) {
          this.currentEmployee.availableFrom = this.currentEmployee.availableFrom.split('T')[0];
        }
      },
      error: (err) => {
        console.error('Error loading profile:', err);
        if (err.status === 401) {
          console.error('Unauthorized - redirecting to login');
          this.authService.logout();
          this.router.navigate(['/login']);
        } else if (err.status === 404) {
          console.error('Employee not found');
          alert('Employee profile not found');
        } else {
          console.error('Server error:', err.message || 'Unknown error');
          alert('Error loading profile. Please try again.');
        }
      }
    });
  }

  onEdit(): void {
    this.editMode = true;
  }

  onSave(): void {
    if (!this.currentEmployee) return;

    this.employeeService.updateEmployee(this.currentEmployee.employeeId, this.currentEmployee, this.selectedFile).subscribe({
      next: () => {
        alert('Profile updated successfully!');
        this.editMode = false;
        this.selectedFile = undefined;
        this.loadCurrentEmployee();
      },
      error: (err) => {
        console.error('Error updating profile', err);
        alert('Error updating profile');
      }
    });
  }

  onCancel(): void {
    this.editMode = false;
    this.selectedFile = undefined;
    this.loadCurrentEmployee();
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  onChangePassword(): void {
    this.changePasswordMode = true;
    this.passwordData = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };
  }

  onSavePassword(): void {
    if (this.passwordData.newPassword !== this.passwordData.confirmPassword) {
      alert('New passwords do not match');
      return;
    }

    if (this.passwordData.newPassword.length < 6) {
      alert('Password must be at least 6 characters long');
      return;
    }

    this.authService.changePassword(this.passwordData.currentPassword, this.passwordData.newPassword).subscribe({
      next: () => {
        alert('Password changed successfully!');
        this.changePasswordMode = false;
        this.passwordData = {
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        };
      },
      error: (err) => {
        console.error('Error changing password:', err);
        alert('Error changing password: ' + (err.error?.message || err.message || 'Please try again'));
      }
    });
  }

  onCancelPassword(): void {
    this.changePasswordMode = false;
    this.passwordData = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };
    this.showCurrentPassword = false;
    this.showNewPassword = false;
    this.showConfirmPassword = false;
  }

  toggleCurrentPasswordVisibility(): void {
    this.showCurrentPassword = !this.showCurrentPassword;
  }

  toggleNewPasswordVisibility(): void {
    this.showNewPassword = !this.showNewPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  goBackToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}