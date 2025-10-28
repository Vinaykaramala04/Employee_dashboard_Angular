import { CommonModule } from '@angular/common';
import { Component, NgModule, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, NavigationEnd, Router, RouterModule } from '@angular/router';
import { AuthService } from '../Service/auth-service';
import { filter } from 'rxjs/operators';
import { EmployeeService } from '../Service/EmployeeService';
import { MedicalClaimService } from '../Service/medical-claim-service';
import { ImageService } from '../Service/image.service';

interface DashboardCard {
  title: string;
  text: string;
  btn: string;
  route: string;
  icon: string;
  badge?: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class Dashboard implements OnInit {
  role: string | null = null;
  hasChildRoute = false;
  userName: string | null = null;
  userEmail: string | null = null;
  cards: DashboardCard[] = [];
  currentEmployee: any = null;
 
  constructor(private authService: AuthService,
    private employeeService: EmployeeService,
    private medicalClaimService: MedicalClaimService,
    public imageService: ImageService,
     private router: Router, 
     private route: ActivatedRoute) {}


 
  ngOnInit(): void {
    // Check if user is logged in
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/']);
      return;
    }
    
    this.role = this.authService.getRole();
    this.loadCards(); 

    // Get user details
    this.userEmail = this.authService.getEmail();
    if (this.userEmail) {
      this.userName = this.userEmail.split('@')[0];
    } else {
      this.userName = this.role || 'Employee';
    }
    
    // Load current employee details
    this.loadCurrentEmployee();

    this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe((event: NavigationEnd) => {
      // Check if we're on a child route (not just /dashboard)
      this.hasChildRoute = event.url !== '/dashboard' && event.url.startsWith('/dashboard/');
    });
    
    // Initial check
    const currentUrl = this.router.url;
    this.hasChildRoute = currentUrl !== '/dashboard' && currentUrl.startsWith('/dashboard/');
  }


  loadCards(): void {
    // Get role from multiple sources
    const role = this.role || this.authService.getRole() || localStorage.getItem('role');
    
    switch (role) {
      case 'Admin': this.cards = [...this.adminCards]; break;
      case 'Manager': this.cards = [...this.managerCards]; break;
      case 'HR': this.cards = [...this.hrCards]; break;
      case 'Developer': this.cards = [...this.developerCards]; break;
      case 'Tester': this.cards = [...this.testerCards]; break;
      default: 
        // Fallback - show admin cards if role is unclear
        this.cards = [...this.adminCards];
        break;
    }
    
    // Add badge to Employee Requests card
    const requestCard = this.cards.find(card => card.title === 'Employee Requests');
    if (requestCard) {
      const pendingCount = this.getPendingRequestsCount();
      requestCard.badge = pendingCount;
    }
    
    // Add badge to Medical Claims card
    const claimsCard = this.cards.find(card => card.title.includes('Medical Claims'));
    if (claimsCard) {
      const pendingClaimsCount = this.getPendingMedicalClaimsCount();
      claimsCard.badge = pendingClaimsCount;
    }
  }

  goTo(route: string) {
    this.router.navigate([route]).then(success => {
      // Force update hasChildRoute
      setTimeout(() => {
        const newUrl = this.router.url;
        this.hasChildRoute = newUrl !== '/dashboard' && newUrl.startsWith('/dashboard/');
      }, 100);
    }).catch(error => {
      console.error('Navigation error:', error);
    });
  }
  adminCards: DashboardCard[] = [
    { title: 'Employees', text: 'Manage employee details', btn: 'success', route: '/dashboard/employees', icon: 'fas fa-users-cog' },
    { title: 'Employee Requests', text: 'Approve new registrations', btn: 'warning', route: '/dashboard/employee-requests', icon: 'fas fa-user-check' },
    { title: 'Departments', text: 'Manage company departments', btn: 'info', route: '/dashboard/departments', icon: 'fas fa-sitemap' },
    { title: 'Projects', text: 'Manage projects & assignments', btn: 'dark', route: '/dashboard/projects', icon: 'fas fa-tasks' },
    { title: 'Medical Claims', text: 'Approve medical claims', btn: 'danger', route: '/dashboard/medical-claims', icon: 'fas fa-heartbeat' },
    { title: 'Payroll', text: 'Final payroll approval', btn: 'success', route: '/dashboard/payroll', icon: 'fas fa-wallet' },
    { title: 'Attendance', text: 'Track employee attendance', btn: 'secondary', route: '/dashboard/attendance', icon: 'fas fa-clock' },
    { title: 'Leaves', text: 'Manage leave requests', btn: 'info', route: '/dashboard/leaves', icon: 'fas fa-umbrella-beach' }
  ];

  managerCards: DashboardCard[] = [
    { title: 'Team Employees', text: 'View team members', btn: 'success', route: '/dashboard/employees', icon: 'fas fa-user-friends' },
    { title: 'Employee Requests', text: 'Approve new registrations', btn: 'warning', route: '/dashboard/employee-requests', icon: 'fas fa-user-plus' },
    { title: 'My Department', text: 'Manage your department', btn: 'info', route: '/dashboard/departments', icon: 'fas fa-building-user' },
    { title: 'Team Projects', text: 'Oversee team projects', btn: 'dark', route: '/dashboard/projects', icon: 'fas fa-project-diagram' },
    { title: 'Medical Claims', text: 'Approve team medical claims', btn: 'danger', route: '/dashboard/medical-claims', icon: 'fas fa-stethoscope' },
    { title: 'Payroll', text: 'Approve team payroll', btn: 'warning', route: '/dashboard/payroll', icon: 'fas fa-hand-holding-usd' },
    { title: 'Team Attendance', text: 'Team attendance records', btn: 'secondary', route: '/dashboard/attendance', icon: 'fas fa-user-clock' },
    { title: 'Team Leaves', text: 'Manage leave requests', btn: 'info', route: '/dashboard/leaves', icon: 'fas fa-calendar-alt' }
  ];

  hrCards: DashboardCard[] = [
    { title: 'Employees', text: 'Manage employee lifecycle', btn: 'success', route: '/dashboard/employees', icon: 'fas fa-id-badge' },
    { title: 'Employee Invites', text: 'Create & manage invites', btn: 'primary', route: '/dashboard/invites', icon: 'fas fa-paper-plane' },
    { title: 'Departments', text: 'Manage company departments', btn: 'info', route: '/dashboard/departments', icon: 'fas fa-sitemap' },
    { title: 'Projects', text: 'Manage projects & assignments', btn: 'dark', route: '/dashboard/projects', icon: 'fas fa-tasks' },
    { title: 'Medical Claims', text: 'Process medical claims', btn: 'danger', route: '/dashboard/medical-claims', icon: 'fas fa-notes-medical' },
    { title: 'Payroll', text: 'Create & manage payroll', btn: 'success', route: '/dashboard/payroll', icon: 'fas fa-calculator' },
    { title: 'Attendance', text: 'Approve/manage attendance', btn: 'secondary', route: '/dashboard/attendance', icon: 'fas fa-fingerprint' },
    { title: 'Leaves', text: 'Approve leave requests', btn: 'info', route: '/dashboard/leaves', icon: 'fas fa-plane-departure' }
  ];

  developerCards: DashboardCard[] = [
    { title: 'My Projects', text: 'View assigned projects', btn: 'dark', route: '/dashboard/projects', icon: 'fas fa-laptop-code' },
    { title: 'My Department', text: 'View department info', btn: 'info', route: '/dashboard/departments', icon: 'fas fa-code-branch' },
    { title: 'My Medical Claims', text: 'Submit & track claims', btn: 'danger', route: '/dashboard/medical-claims', icon: 'fas fa-first-aid' },
    { title: 'My Attendance', text: 'View your attendance', btn: 'secondary', route: '/dashboard/attendance', icon: 'fas fa-business-time' },
    { title: 'My Leaves', text: 'Leave requests & history', btn: 'warning', route: '/dashboard/leaves', icon: 'fas fa-calendar-minus' }
  ];

  testerCards: DashboardCard[] = [
    { title: 'My Projects', text: 'View assigned testing tasks', btn: 'dark', route: '/dashboard/projects', icon: 'fas fa-vial' },
    { title: 'My Department', text: 'View department info', btn: 'info', route: '/dashboard/departments', icon: 'fas fa-microscope' },
    { title: 'My Medical Claims', text: 'Submit & track claims', btn: 'danger', route: '/dashboard/medical-claims', icon: 'fas fa-band-aid' },
    { title: 'My Attendance', text: 'View your attendance', btn: 'secondary', route: '/dashboard/attendance', icon: 'fas fa-stopwatch' },
    { title: 'My Leaves', text: 'Leave requests & history', btn: 'warning', route: '/dashboard/leaves', icon: 'fas fa-suitcase-rolling' }
  ];

  getPendingRequestsCount(): string {
    const requests = JSON.parse(localStorage.getItem('employeeRequests') || '[]');
    const pendingCount = requests.filter((req: any) => req.status === 'Pending').length;
    return pendingCount > 0 ? pendingCount.toString() : '';
  }

  getPendingMedicalClaimsCount(): string {
    this.medicalClaimService.getAllClaims().subscribe({
      next: (claims) => {
        let pendingCount = 0;
        
        if (this.role === 'HR') {
          // HR only sees claims that need HR approval
          pendingCount = claims.filter(claim => claim.status === 'Pending').length;
        } else if (this.role === 'Manager') {
          // Manager only sees claims that need Manager approval
          pendingCount = claims.filter(claim => claim.status === 'Pending Manager Approval').length;
        } else if (this.role === 'Admin') {
          // Admin only sees claims that need Admin approval
          pendingCount = claims.filter(claim => claim.status === 'Pending Admin Approval').length;
        }
        
        // Update the badge after getting the count
        const claimsCard = this.cards.find(card => card.title.includes('Medical Claims'));
        if (claimsCard) {
          claimsCard.badge = pendingCount > 0 ? pendingCount.toString() : '';
        }
      },
      error: (err) => console.error('Error loading medical claims count', err)
    });
    
    return '';
  }

  getBadge(card: DashboardCard): string {
    return (card as any).badge || '';
  }

  testClick(title: string, route: string): void {
    alert(`Clicked: ${title} - Route: ${route}`);
    console.log('Test click worked!', title, route);
  }

  loadCurrentEmployee(): void {
    const employeeId = this.authService.getEmployeeId();
    if (employeeId) {
      this.employeeService.getEmployeeById(Number(employeeId)).subscribe({
        next: (employee) => {
          this.currentEmployee = employee;
        },
        error: (err) => console.error('Error loading current employee', err)
      });
    }
  }

  getRoleMessage(): string {
    switch (this.role) {
      case 'Admin': return 'You have full system access and can manage all operations.';
      case 'Manager': return 'You can manage your team and approve requests.';
      case 'HR': return 'You can manage employees and process HR requests.';
      case 'Developer': return 'You can view your projects and submit requests.';
      case 'Tester': return 'You can view your testing tasks and submit requests.';
      default: return 'Welcome to StaffSync dashboard.';
    }
  }

  viewMyProfile(): void {
    this.router.navigate(['/dashboard/profile']);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
