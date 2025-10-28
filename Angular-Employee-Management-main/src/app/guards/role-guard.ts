import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../Service/auth-service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const expectedRoles = route.data['roles'] as string[];
    const userRole = this.authService.getRole();

    console.log('RoleGuard - Expected roles:', expectedRoles);
    console.log('RoleGuard - User role:', userRole);

    // Temporarily allow all navigation for testing
    if (!userRole) {
      console.log('RoleGuard - No role found, but allowing access for testing');
      return true;
    }

    if (!expectedRoles.includes(userRole)) {
      console.log('RoleGuard - Role mismatch, but allowing access for testing');
      return true;
    }

    console.log('RoleGuard - Access granted');
    return true;
  }
}
