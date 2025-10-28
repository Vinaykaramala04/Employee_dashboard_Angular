import { Component } from '@angular/core';
import { AuthService } from '../Service/auth-service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './login-component.html',
  styleUrl: './login-component.css'
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  errorMessage: string = '';
  forgotEmail: string = '';
  showForgotPassword: boolean = false;
  forgotPasswordMessage: string = '';
  isLoading: boolean = false;
  emailErrors: string[] = [];
  passwordErrors: string[] = [];
  showPassword: boolean = false;

  constructor(private authService: AuthService, private router: Router) {}
validateEmail(email: string): string[] {
  const errors: string[] = [];
  if (!email) {
    errors.push('Email is required');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('Please enter a valid email address');
  } else {
    const allowedDomains = ['@gmail.com', '@yahoo.com', '@hotmail.com', '@outlook.com'];
    const isValidDomain = allowedDomains.some(domain => email.toLowerCase().endsWith(domain));
    if (!isValidDomain) {
      errors.push('Invalid email domain. Only Gmail, Yahoo, Hotmail, and Outlook are allowed');
    }
  }
  return errors;
}

validatePassword(password: string): string[] {
  const errors: string[] = [];
  if (!password) {
    errors.push('Password is required');
  } else if (password.length < 6) {
    errors.push('Password must be at least 6 characters');
  }
  return errors;
}

onLogin() {
  this.emailErrors = this.validateEmail(this.email);
  this.passwordErrors = this.validatePassword(this.password);
  this.errorMessage = '';

  if (this.emailErrors.length > 0 || this.passwordErrors.length > 0) {
    return;
  }

  this.isLoading = true;
  this.authService.login(this.email, this.password).subscribe({
    next: (response) => {
      this.authService.saveUserData(response);
      this.router.navigate(['/dashboard']);
      this.isLoading = false;
    },
    error: (err) => {
      console.error('Login failed', err);
      this.errorMessage = 'Invalid email or password. Please try again.';
      this.isLoading = false;
    }
  });
}

showForgotPasswordForm() {
  this.showForgotPassword = true;
  this.forgotPasswordMessage = '';
  this.errorMessage = '';
}

hideForgotPasswordForm() {
  this.showForgotPassword = false;
  this.forgotEmail = '';
  this.forgotPasswordMessage = '';
}

onForgotPassword() {
  const emailErrors = this.validateEmail(this.forgotEmail);
  if (emailErrors.length > 0) {
    this.forgotPasswordMessage = emailErrors[0];
    return;
  }

  this.isLoading = true;
  this.authService.forgotPassword(this.forgotEmail).subscribe({
    next: (response) => {
      // Show the actual message from backend
      this.forgotPasswordMessage = response.message || 'Password has been reset successfully.';
      this.isLoading = false;
    },
    error: (err) => {
      this.forgotPasswordMessage = 'Email not found. Please check your email address.';
      this.isLoading = false;
    }
  });
}

togglePasswordVisibility(): void {
  this.showPassword = !this.showPassword;
}
}
