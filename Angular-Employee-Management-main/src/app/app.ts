import { Component, OnInit, signal, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { RouterOutlet, Router, NavigationEnd, RouterModule } from '@angular/router';
import { filter } from 'rxjs/operators';

import { AuthService } from './Service/auth-service';
import { CommonModule } from '@angular/common';
import { DepartmentComponent } from './department/department';
import { EmployeeService } from './Service/EmployeeService';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, RouterModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App  implements OnInit{

  title = 'EmployeeManagement';

  userName: string | null = null;
  role: string | null = null;
  isLoggedIn: boolean = false;


   constructor(
    public authService: AuthService,
    private employeeService: EmployeeService,
    private router: Router,
    private cdr: ChangeDetectorRef
) {}

ngOnInit(): void {
    // Clear any existing session data on app start
    this.authService.logout();
    this.loadUserData();
    
    // Refresh user data on navigation
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      if (this.authService.isLoggedIn()) {
        this.loadUserData();
      }
    });
  }

  loadUserData(): void {
    console.log('🔍 Loading user data...');
    
    // Check if token exists and is valid
    const token = this.authService.getToken();
    console.log('Token from storage:', token);
    
    if (token) {
      try {
        // Basic token validation - check if it's expired
        const payload = JSON.parse(atob(token.split('.')[1]));
        const isExpired = payload.exp * 1000 < Date.now();
        console.log('Token expired?', isExpired);
        
        if (isExpired) {
          // Token expired, clear storage
          console.log('🚫 Token expired, clearing storage');
          this.authService.logout();
          this.isLoggedIn = false;
          this.userName = null;
          this.role = null;
          return;
        }
      } catch (error) {
        // Invalid token, clear storage
        console.log('🚫 Invalid token, clearing storage');
        this.authService.logout();
        this.isLoggedIn = false;
        this.userName = null;
        this.role = null;
        return;
      }
    }

    this.isLoggedIn = this.authService.isLoggedIn();
    this.role = this.authService.getRole();
    const email = this.authService.getEmail();
    
    console.log('Auth check results:');
    console.log('- isLoggedIn:', this.isLoggedIn);
    console.log('- role:', this.role);
    console.log('- email:', email);
    
    if (this.isLoggedIn) {
      // Use email as display name to avoid 403 errors
      if (email) {
        this.userName = email.split('@')[0]; // Use email username part
      } else {
        this.userName = this.role || 'Employee';
      }
      console.log('✅ User logged in as:', this.userName);
    } else {
      this.userName = null;
      this.role = null;
      console.log('❌ No user logged in');
    }
  }

  logout() {
    console.log('Logout clicked - before:', this.isLoggedIn);
    this.authService.logout();
    // Clear user data immediately
    this.userName = null;
    this.role = null;
    this.isLoggedIn = false;
    console.log('Logout clicked - after:', this.isLoggedIn);
    // Force change detection to update navbar
    this.cdr.detectChanges();
    // Navigate to home page
    this.router.navigate(['/']);
  }

  navigateHome() {
    if (this.isLoggedIn) {
      this.router.navigate(['/dashboard']);
    } else {
      this.router.navigate(['/']);
    }
  }
}
