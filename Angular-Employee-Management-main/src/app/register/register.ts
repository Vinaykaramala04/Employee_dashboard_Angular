import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { EmployeeRequest } from '../Models/EmployeeRequest';
import { Department } from '../Models/Department';
import { DepartmentService } from '../Service/department-service';
import { EmployeeRequestService } from '../Service/employee-request-service';
import { InviteService, ValidateInviteDto } from '../Service/invite.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent implements OnInit {
  step = 1; // 1: Validate Invite, 2: Complete Registration
  
  inviteData = {
    email: '',
    inviteCode: ''
  };
  
  validatedInvite: any = null;
  
  employeeRequest: EmployeeRequest = {
    name: '',
    email: '',
    phone: '',
    alternatePhone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    dateOfBirth: '',
    gender: '',
    maritalStatus: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelation: '',
    education: '',
    experience: '',
    previousCompany: '',
    skills: '',
    expectedSalary: 0,
    availableFrom: '',
    password: '',
    departmentId: 0,
    requestedRole: 'Employee',
    status: 'Pending',
    requestDate: new Date().toISOString()
  };

  confirmPassword = '';
  showPassword = false;
  showConfirmPassword = false;

  departments: Department[] = [];
  selectedFile?: File;
  resumeFile?: File;
  isSubmitting = false;

  // Form validation errors
  formErrors: { [key: string]: string[] } = {};
  inviteErrors: { [key: string]: string[] } = {};
  inviteErrorMessage = '';
  isValidatingInvite = false;
  showSuccessMessage = false;
  successMessage = '';

  constructor(
    private router: Router,
    private departmentService: DepartmentService,
    private employeeRequestService: EmployeeRequestService,
    private inviteService: InviteService
  ) {}

  ngOnInit(): void {
    // Don't load departments until invite is validated
  }

  loadDepartments(): void {
    console.log('Loading departments...');
    this.departmentService.getDepartments().subscribe({
      next: (data) => {
        console.log('Departments loaded:', data);
        this.departments = data;
        // Set first department as default if none selected
        if (data.length > 0 && this.employeeRequest.departmentId === 0) {
          this.employeeRequest.departmentId = data[0].departmentId;
        }
      },
      error: (err) => {
        console.error('Error loading departments:', err);
        console.error('Full error object:', err);
        // Fallback departments if API fails
        this.departments = [
          { departmentId: 1, name: 'IT Department', managerId: null, isActive: true, iconPath: '' },
          { departmentId: 2, name: 'HR Department', managerId: null, isActive: true, iconPath: '' },
          { departmentId: 3, name: 'Finance Department', managerId: null, isActive: true, iconPath: '' }
        ];
        this.employeeRequest.departmentId = 1;
      }
    });
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  onResumeSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.resumeFile = file;
    }
  }

  validateInvite(): void {
    // Clear previous errors
    this.inviteErrors = {};
    this.inviteErrorMessage = '';
    
    // Validate email
    this.inviteErrors['email'] = this.validateInviteField('email', this.inviteData.email);
    
    // Validate invite code
    this.inviteErrors['inviteCode'] = this.validateInviteField('inviteCode', this.inviteData.inviteCode);
    
    // Check if there are any validation errors
    const hasErrors = Object.values(this.inviteErrors).some(errors => errors.length > 0);
    if (hasErrors) {
      return;
    }

    this.isValidatingInvite = true;
    this.inviteService.validateInvite(this.inviteData).subscribe({
      next: (response) => {
        this.validatedInvite = response;
        this.employeeRequest.email = this.inviteData.email;
        this.employeeRequest.departmentId = response.departmentId;
        this.employeeRequest.requestedRole = response.roleName;
        this.loadDepartments();
        this.step = 2;
        this.isValidatingInvite = false;
      },
      error: (err) => {
        console.error('Invalid invite', err);
        this.inviteErrorMessage = 'Invalid or expired invite code. Please check your email and code.';
        this.isValidatingInvite = false;
      }
    });
  }

  onSubmit(): void {
    if (this.isSubmitting) return;
    
    // Validate all required fields
    this.validateAllFields();
    
    // Check if there are any validation errors
    const hasErrors = Object.values(this.formErrors).some(errors => errors.length > 0);
    if (hasErrors) {
      return;
    }
    
    this.isSubmitting = true;
    this.employeeRequestService.submitRequest(this.employeeRequest, this.selectedFile, this.resumeFile).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.showSuccessMessage = true;
        this.successMessage = `Registration request submitted successfully!\n\nRole: ${this.validatedInvite.roleName}\nDepartment: ${this.validatedInvite.departmentName}\n\nYour application is now pending admin approval. You will be able to login with your email and password once approved.`;
        
        // Auto redirect after 8 seconds
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 8000);
      },
      error: (err) => {
        console.error('Error submitting request', err);
        this.inviteErrorMessage = 'Error submitting request. Please try again.';
        this.isSubmitting = false;
      }
    });
  }

  goBackToInvite(): void {
    this.step = 1;
    this.validatedInvite = null;
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  validateField(fieldName: string, value: any): string[] {
    const errors: string[] = [];
    
    switch (fieldName) {
      case 'name':
        if (!value || value.trim().length < 2) {
          errors.push('Name must be at least 2 characters long');
        }
        if (value && /\d/.test(value)) {
          errors.push('Name should not contain numbers');
        }
        if (value && /[^a-zA-Z\s]/.test(value)) {
          errors.push('Name should only contain letters and spaces');
        }
        break;
      case 'phone':
        if (!value || !/^[\d\s\-\+\(\)]{10,}$/.test(value)) {
          errors.push('Please enter a valid phone number');
        }
        break;
      case 'email':
        if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errors.push('Please enter a valid email address');
        }
        break;
      case 'password':
        if (!value || value.length < 6) {
          errors.push('Password must be at least 6 characters long');
        }
        if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(value)) {
          errors.push('Password must contain at least one uppercase letter, one lowercase letter, and one number');
        }
        break;
      case 'confirmPassword':
        if (value !== this.employeeRequest.password) {
          errors.push('Passwords do not match');
        }
        break;
    }
    
    return errors;
  }

  onFieldBlur(fieldName: string, value: any): void {
    this.formErrors[fieldName] = this.validateField(fieldName, value);
  }

  hasFieldError(fieldName: string): boolean {
    return this.formErrors[fieldName] && this.formErrors[fieldName].length > 0;
  }

  hasInviteError(fieldName: string): boolean {
    return this.inviteErrors[fieldName] && this.inviteErrors[fieldName].length > 0;
  }

  validateInviteField(fieldName: string, value: any): string[] {
    const errors: string[] = [];
    
    switch (fieldName) {
      case 'email':
        if (!value || value.trim() === '') {
          errors.push('Email is required');
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errors.push('Please enter a valid email address');
        }
        break;
      case 'inviteCode':
        if (!value || value.trim() === '') {
          errors.push('Invite code is required');
        } else if (value.length !== 6) {
          errors.push('Invite code must be 6 characters long');
        }
        break;
    }
    
    return errors;
  }

  onInviteFieldBlur(fieldName: string, value: any): void {
    this.inviteErrors[fieldName] = this.validateInviteField(fieldName, value);
  }

  validateAllFields(): void {
    // Validate all required fields
    this.formErrors['name'] = this.validateField('name', this.employeeRequest.name);
    this.formErrors['phone'] = this.validateField('phone', this.employeeRequest.phone);
    this.formErrors['password'] = this.validateField('password', this.employeeRequest.password);
    this.formErrors['confirmPassword'] = this.validateField('confirmPassword', this.confirmPassword);
    
    // Validate other required fields
    if (!this.employeeRequest.dateOfBirth) {
      this.formErrors['dateOfBirth'] = ['Date of birth is required'];
    }
    if (!this.employeeRequest.gender) {
      this.formErrors['gender'] = ['Gender is required'];
    }
    if (!this.employeeRequest.address) {
      this.formErrors['address'] = ['Address is required'];
    }
    if (!this.employeeRequest.city) {
      this.formErrors['city'] = ['City is required'];
    }
    if (!this.employeeRequest.state) {
      this.formErrors['state'] = ['State is required'];
    }
    if (!this.employeeRequest.zipCode) {
      this.formErrors['zipCode'] = ['ZIP code is required'];
    }
    if (!this.resumeFile) {
      this.formErrors['resume'] = ['Resume is required'];
    }
  }

  goToLogin(): void {
    this.router.navigate(['/']);
  }
}