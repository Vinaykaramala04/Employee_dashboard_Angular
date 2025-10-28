import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { EmployeeRequest } from '../Models/EmployeeRequest';
import { EmployeeRequestService } from '../Service/employee-request-service';

@Component({
  selector: 'app-employee-requests',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './employee-requests.html',
  styleUrl: './employee-requests.css'
})
export class EmployeeRequestsComponent implements OnInit {
  pendingRequests: EmployeeRequest[] = [];
  selectedRequest: EmployeeRequest | null = null;
  showDetails = false;
  isLoading = false;

  constructor(private employeeRequestService: EmployeeRequestService, private router: Router) {}

  ngOnInit(): void {
    this.loadPendingRequests();
  }

  loadPendingRequests(): void {
    this.isLoading = true;
    this.employeeRequestService.getPendingRequests().subscribe({
      next: (data) => {
        this.pendingRequests = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading requests', err);
        this.isLoading = false;
      }
    });
  }

  approveRequest(requestId: number): void {
    if (confirm('Are you sure you want to approve this request?')) {
      this.employeeRequestService.approveRequest(requestId).subscribe({
        next: () => {
          alert('Request approved successfully!');
          this.loadPendingRequests();
        },
        error: (err) => console.error('Error approving request', err)
      });
    }
  }

  rejectRequest(requestId: number): void {
    const reason = prompt('Please provide a reason for rejection:');
    if (reason) {
      this.employeeRequestService.rejectRequest(requestId, reason).subscribe({
        next: () => {
          alert('Request rejected successfully!');
          this.loadPendingRequests();
        },
        error: (err) => console.error('Error rejecting request', err)
      });
    }
  }

  viewDetails(request: EmployeeRequest): void {
    this.selectedRequest = request;
    this.showDetails = true;
  }

  closeDetails(): void {
    this.showDetails = false;
    this.selectedRequest = null;
  }

  goBackToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}