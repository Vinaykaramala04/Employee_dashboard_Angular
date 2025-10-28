import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MedicalClaim, MedicalClaimDto } from '../Models/MedicalClaim';
import { MedicalClaimService } from '../Service/medical-claim-service';
import { AuthService } from '../Service/auth-service';
import { EmployeeService } from '../Service/EmployeeService';
import { ClaimAttachmentService } from '../Service/claim-attachment-service';

@Component({
  selector: 'app-medical-claims',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './medical-claims.html',
  styleUrls: ['./medical-claims.css']
})
export class MedicalClaimsComponent implements OnInit {
  // Three sections for different dashboards
  ownClaims: MedicalClaim[] = []; // User's own claims
  pendingClaims: MedicalClaim[] = []; // Claims to approve
  approvedClaims: MedicalClaim[] = []; // Approved claims (for admin)
  
  selectedClaim: MedicalClaimDto | null = null;
  selectedFile: File | null = null;
  showForm = false;
  role: string | null = null;
  currentEmployeeId: number = 0;
  activeTab: 'submit' | 'own' | 'pending' | 'approved' = 'submit';
  employeeNames: { [key: number]: string } = {}; // Cache for employee names
  employeeRoles: { [key: number]: string } = {}; // Cache for employee roles
  claimAttachments: { [key: number]: string } = {}; // Cache for claim file paths
  
  // Search and filter properties
  searchTerm = '';
  statusFilter = '';
  claimTypeFilter = '';
  roleFilter = '';
  minAmount = '';
  maxAmount = '';
  filteredOwnClaims: MedicalClaim[] = [];
  filteredPendingClaims: MedicalClaim[] = [];

  constructor(
    private medicalClaimService: MedicalClaimService,
    private authService: AuthService,
    private employeeService: EmployeeService,
    private claimAttachmentService: ClaimAttachmentService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.role = this.authService.getRole();
    this.currentEmployeeId = Number(this.authService.getEmployeeId());
    this.loadClaims();
    
    // Set default tab based on role
    if (this.role === 'Developer' || this.role === 'Tester') {
      this.activeTab = 'submit';
    }
  }

  loadClaims(): void {
    this.medicalClaimService.getAllClaims().subscribe({
      next: (data) => {
        console.log('All claims loaded:', data);
        console.log('Current role:', this.role);
        
        // Separate own claims and pending claims
        this.ownClaims = data.filter(claim => claim.employeeId === this.currentEmployeeId);
        
        if (this.role === 'HR') {
          // HR sees claims that are 'Pending'
          this.pendingClaims = data.filter(claim => 
            claim.status === 'Pending' && 
            claim.employeeId !== this.currentEmployeeId
          );
        } else if (this.role === 'Manager') {
          // Manager sees ALL pending claims (Pending + Pending Manager Approval)
          this.pendingClaims = data.filter(claim => 
            (claim.status === 'Pending' || claim.status === 'Pending Manager Approval') &&
            claim.employeeId !== this.currentEmployeeId
          );
        } else if (this.role === 'Admin') {
          // Admin sees ALL pending claims
          this.pendingClaims = data.filter(claim => 
            (claim.status === 'Pending' || claim.status === 'Pending Manager Approval' || claim.status === 'Pending Admin Approval') &&
            claim.employeeId !== this.currentEmployeeId
          );
          // Admin also sees all approved claims
          this.approvedClaims = data.filter(claim => 
            claim.status === 'Approved' || claim.status === 'Rejected'
          );
        } else {
          // Developer/Tester only see their own claims
          this.pendingClaims = [];
        }
        
        console.log('Own claims:', this.ownClaims);
        console.log('Pending claims:', this.pendingClaims);
        
        // Initialize filtered arrays
        this.filteredOwnClaims = [...this.ownClaims];
        this.filteredPendingClaims = [...this.pendingClaims];
        
        // Load employee names and attachments for all claims
        this.loadEmployeeNames([...this.ownClaims, ...this.pendingClaims, ...this.approvedClaims]);
        this.loadClaimAttachments([...this.ownClaims, ...this.pendingClaims, ...this.approvedClaims]);
      },
      error: (err) => console.error('Error loading claims', err)
    });
  }

  loadEmployeeNames(claims: MedicalClaim[]): void {
    // Use getEmployees() to avoid 403 errors on individual employee fetch
    this.employeeService.getEmployees().subscribe({
      next: (employees) => {
        console.log('Loaded all employees:', employees);
        // Create maps of employeeId -> name and role
        employees.forEach(emp => {
          this.employeeNames[emp.employeeId] = emp.name;
          // Map roleId to role name (you may need to adjust this based on your role structure)
          this.employeeRoles[emp.employeeId] = this.getRoleName(emp.roleId);
        });
        console.log('Employee names map:', this.employeeNames);
        console.log('Employee roles map:', this.employeeRoles);
      },
      error: (err) => {
        console.error('Error loading employees:', err);
        // Fallback: use employee IDs
        const uniqueEmployeeIds = [...new Set(claims.map(claim => claim.employeeId))];
        uniqueEmployeeIds.forEach(id => {
          this.employeeNames[id] = `Employee ${id}`;
          this.employeeRoles[id] = 'Employee';
        });
      }
    });
  }

  getRoleName(roleId?: number): string {
    // Map roleId to role name - adjust based on your role structure
    switch (roleId) {
      case 1: return 'Admin';
      case 2: return 'HR';
      case 3: return 'Manager';
      case 4: return 'Developer';
      case 5: return 'Tester';
      default: return 'Employee';
    }
  }

  getEmployeeRole(employeeId: number): string {
    return this.employeeRoles[employeeId] || 'Employee';
  }

  getEmployeeName(employeeId: number): string {
    const name = this.employeeNames[employeeId] || `Employee ${employeeId}`;
    console.log(`Getting name for employee ${employeeId}: ${name}`);
    return name;
  }

  loadClaimAttachments(claims: MedicalClaim[]): void {
    // Only load attachments if user has permission
    if (this.role === 'Admin' || this.role === 'Manager' || this.role === 'HR') {
      this.claimAttachmentService.getAllAttachments().subscribe({
        next: (attachments) => {
          console.log('Loaded attachments:', attachments);
          // Create a map of claimId -> filePath
          attachments.forEach(att => {
            this.claimAttachments[att.claimId] = att.filePath;
          });
          console.log('Claim attachments map:', this.claimAttachments);
        },
        error: (err) => {
          console.error('Error loading attachments:', err);
          // If 403 error, show message
          if (err.status === 403) {
            console.log('No permission to view attachments');
          }
        }
      });
    } else {
      // For Developer/Tester, they can only see their own claim attachments
      // We'll need to implement a different approach for them
      console.log('Limited attachment access for role:', this.role);
    }
  }

  hasAttachment(claimId: number): boolean {
    const filePath = this.claimAttachments[claimId];
    // Only show View File button for files that actually exist (new format)
    return !!(filePath && filePath.startsWith('/uploads/claims/'));
  }
  
  hasOldAttachment(claimId: number): boolean {
    const filePath = this.claimAttachments[claimId];
    // Check if it's an old format file that doesn't exist
    return !!(filePath && filePath.startsWith('images/claimimages/'));
  }

  viewAttachment(claimId: number): void {
    const filePath = this.claimAttachments[claimId];
    if (filePath) {
      console.log('Original file path from DB:', filePath);
      
      if (filePath.startsWith('/uploads/claims/')) {
        // New format - files exist in correct location
        const fileUrl = `https://localhost:7247${filePath}`;
        console.log('Opening file at:', fileUrl);
        window.open(fileUrl, '_blank');
      } else if (filePath.startsWith('images/claimimages/')) {
        // Old format - files don't exist, show message
        const fileName = filePath.split('/').pop() || filePath;
        alert(`File "${fileName}" is from old system and not accessible.\n\nOnly newly uploaded files can be viewed.`);
      } else {
        // Unknown format
        alert('File path format not recognized.');
      }
      
    } else {
      alert('No file attachment found for this claim.');
    }
  }

  getFileIcon(claimId: number): string {
    const filePath = this.claimAttachments[claimId];
    if (!filePath) return 'fas fa-file';
    
    const extension = filePath.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf': return 'fas fa-file-pdf';
      case 'jpg': case 'jpeg': case 'png': case 'gif': return 'fas fa-file-image';
      case 'doc': case 'docx': return 'fas fa-file-word';
      case 'xls': case 'xlsx': return 'fas fa-file-excel';
      default: return 'fas fa-file';
    }
  }

  onNew(): void {
    this.selectedClaim = {
      employeeId: this.currentEmployeeId,
      claimType: '',
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending',
      isActive: true
    };
    this.showForm = true;
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  onSave(): void {
    if (!this.selectedClaim) return;

    this.medicalClaimService.submitClaim(this.selectedClaim, this.selectedFile || undefined).subscribe({
      next: () => {
        this.loadClaims();
        this.showForm = false;
        this.selectedClaim = null;
        this.selectedFile = null;
        alert('Medical claim submitted successfully!');
      },
      error: (err) => {
        console.error('Error saving claim', err);
        alert('Error submitting claim: ' + (err.error?.message || err.message));
      }
    });
  }

  onApprove(claimId: number): void {
    console.log('Approving claim:', claimId, 'by role:', this.role);
    this.medicalClaimService.approveClaim(claimId, true).subscribe({
      next: (result) => {
        console.log('Approval successful:', result);
        this.loadClaims();
        
        // Show appropriate message based on result status and role
        if (result.status === 'Approved') {
          alert('🎉 Claim Approved Successfully! The claim has been fully approved and processed.');
        } else if (result.status === 'Pending Manager Approval') {
          alert('Claim sent to Manager for approval!');
        } else if (result.status === 'Pending Admin Approval') {
          alert('Claim sent to Admin for final approval!');
        } else {
          alert('Claim processed successfully!');
        }
      },
      error: (err) => {
        console.error('Error approving claim:', err);
        alert('Error approving claim: ' + (err.error?.message || err.message));
      }
    });
  }

  onReject(claimId: number): void {
    if (!confirm('Are you sure you want to reject this claim?')) return;
    
    console.log('Rejecting claim:', claimId, 'by role:', this.role);
    this.medicalClaimService.approveClaim(claimId, false).subscribe({
      next: (result) => {
        console.log('Rejection successful:', result);
        this.loadClaims();
        alert('Claim rejected successfully!');
      },
      error: (err) => {
        console.error('Error rejecting claim:', err);
        alert('Error rejecting claim: ' + (err.error?.message || err.message));
      }
    });
  }

  onCancel(): void {
    this.showForm = false;
    this.selectedClaim = null;
    this.selectedFile = null;
  }

  canApprove(): boolean {
    return this.role === 'HR' || this.role === 'Manager' || this.role === 'Admin';
  }

  canApproveThisClaim(claim: MedicalClaim): boolean {
    // Don't show buttons for already processed claims
    if (claim.status === 'Approved' || claim.status === 'Rejected') {
      return false;
    }
    
    // HR can approve any pending claim
    if (this.role === 'HR') {
      return true;
    }
    
    // Manager can approve any pending claim
    if (this.role === 'Manager') {
      return true;
    }
    
    // Admin can approve any pending claim
    if (this.role === 'Admin') {
      return true;
    }
    
    return false;
  }

  switchTab(tab: 'submit' | 'own' | 'pending' | 'approved'): void {
    this.activeTab = tab;
    if (tab === 'submit') {
      this.onNew();
    }
  }
  
  resetForm(): void {
    this.selectedClaim = {
      employeeId: this.currentEmployeeId,
      claimType: '',
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending',
      isActive: true
    };
    this.selectedFile = null;
  }

  getCurrentClaims(): MedicalClaim[] {
    return this.activeTab === 'own' ? this.filteredOwnClaims : this.filteredPendingClaims;
  }

  applyFilters(): void {
    this.filteredOwnClaims = this.filterClaims(this.ownClaims);
    this.filteredPendingClaims = this.filterClaims(this.pendingClaims);
  }

  filterClaims(claims: MedicalClaim[]): MedicalClaim[] {
    return claims.filter(claim => {
      // Search term filter (employee name or claim type)
      const employeeName = this.getEmployeeName(claim.employeeId).toLowerCase();
      const searchMatch = !this.searchTerm || 
        employeeName.includes(this.searchTerm.toLowerCase()) ||
        claim.claimType.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      // Status filter
      const statusMatch = !this.statusFilter || claim.status === this.statusFilter;
      
      // Claim type filter
      const claimTypeMatch = !this.claimTypeFilter || claim.claimType === this.claimTypeFilter;
      
      // Role filter
      const employeeRole = this.getEmployeeRole(claim.employeeId);
      const roleMatch = !this.roleFilter || employeeRole === this.roleFilter;
      
      // Amount filter
      const minAmountMatch = !this.minAmount || claim.amount >= parseFloat(this.minAmount);
      const maxAmountMatch = !this.maxAmount || claim.amount <= parseFloat(this.maxAmount);
      
      return searchMatch && statusMatch && claimTypeMatch && roleMatch && minAmountMatch && maxAmountMatch;
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter = '';
    this.claimTypeFilter = '';
    this.roleFilter = '';
    this.minAmount = '';
    this.maxAmount = '';
    this.applyFilters();
  }

  getUniqueStatuses(): string[] {
    const allClaims = [...this.ownClaims, ...this.pendingClaims];
    return [...new Set(allClaims.map(claim => claim.status))];
  }

  getUniqueClaimTypes(): string[] {
    const allClaims = [...this.ownClaims, ...this.pendingClaims];
    return [...new Set(allClaims.map(claim => claim.claimType))];
  }

  getUniqueRoles(): string[] {
    const allClaims = [...this.ownClaims, ...this.pendingClaims];
    const roles = allClaims.map(claim => this.getEmployeeRole(claim.employeeId));
    return [...new Set(roles)];
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'Pending': return 'bg-warning';
      case 'Pending Manager Approval': return 'bg-info';
      case 'Pending Admin Approval': return 'bg-primary';
      case 'Approved': return 'bg-success';
      case 'Rejected': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }

  getNextApprover(status: string): string {
    console.log('Getting next approver for status:', status);
    const message = this.getStatusMessage(status);
    console.log('Returning message:', message);
    return message;
  }

  getStatusMessage(status: string): string {
    switch (status?.toLowerCase()) {
      case 'pending': return 'Waiting for HR approval';
      case 'pending manager approval': return 'Waiting for Manager approval';
      case 'pending admin approval': return 'Waiting for Admin approval';
      case 'approved': return 'Claim approved';
      case 'rejected': return 'Claim rejected';
      default: return 'Status: ' + status;
    }
  }

  goBackToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}