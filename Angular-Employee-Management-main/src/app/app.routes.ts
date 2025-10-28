import { Routes } from '@angular/router';
import { LoginComponent } from './login-component/login-component';
import { RoleGuard } from './guards/role-guard';
import { AuthGuard } from './guards/auth-guard';
import { Dashboard } from './dashboard/dashboard';
import { EmployeeComponent } from './employee/employee';
import { DepartmentComponent } from './department/department';
import { ProjectComponent } from './project/project';
import { AttendanceComponent } from './attendance/attendance';
import { LeaveComponent } from './leave/leave';
import { HomeComponent } from './home/home';
import { RegisterComponent } from './register/register';
import { EmployeeRequestsComponent } from './employee-requests/employee-requests';
import { MedicalClaimsComponent } from './medical-claims/medical-claims';
import { PayrollComponent } from './payroll/payroll';
import { InviteComponent } from './invite/invite.component';
import { ProfileComponent } from './profile/profile.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // All routes under dashboard
  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'employees',
        component: EmployeeComponent,
        canActivate: [RoleGuard],
        data: { roles: ['Admin', 'Manager', 'Developer','Tester','HR'] }
      },
      
{
  path: 'leaves',
  component: LeaveComponent,
  canActivate: [RoleGuard],
  data: { roles: ['Admin', 'Manager', 'Developer','Tester','HR'] }
},
      {
        path: 'departments',
        component: DepartmentComponent,
        canActivate: [RoleGuard],
        data: { roles: ['Admin', 'Manager', 'Developer','Tester','HR'] }
      },
      {
        path: 'projects',
        component: ProjectComponent,
        canActivate: [RoleGuard],
        data: { roles: ['Admin', 'Manager', 'Developer','Tester','HR'] }
      },
      {
        path: 'attendance',
        component: AttendanceComponent,
        canActivate: [RoleGuard],
        data: { roles: ['Admin', 'Manager', 'Developer','Tester','HR'] }
      },
      {
        path: 'reports',
        component: Dashboard, // Replace later with ReportsComponent
        canActivate: [RoleGuard],
        data: { roles: ['Admin', 'Manager', 'HR'] }
      },
      {
        path: 'settings',
        component: Dashboard, // Replace later with SettingsComponent
        canActivate: [RoleGuard],
        data: { roles:['Admin', 'Manager', 'Developer','Tester','HR'] }
      },

      {
        path: 'employee-requests',
        component: EmployeeRequestsComponent,
        canActivate: [RoleGuard],
        data: { roles: ['Admin', 'Manager', 'HR'] }
      },
      {
        path: 'medical-claims',
        component: MedicalClaimsComponent,
        canActivate: [RoleGuard],
        data: { roles: ['Admin', 'Manager', 'Developer', 'Tester', 'HR'] }
      },
      {
        path: 'payroll',
        component: PayrollComponent,
        canActivate: [RoleGuard],
        data: { roles: ['Admin', 'Manager', 'HR'] }
      },
      {
        path: 'invites',
        component: InviteComponent,
        canActivate: [RoleGuard],
        data: { roles: ['HR'] }
      },
      {
        path: 'profile',
        component: ProfileComponent,
        canActivate: [RoleGuard],
        data: { roles: ['Admin', 'Manager', 'Developer', 'Tester', 'HR'] }
      }
 
    ]
  },

  { path: 'unauthorized', component: LoginComponent },
  { path: '**', redirectTo: 'login' }
];
