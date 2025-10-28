import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { InviteService, CreateInviteDto, InviteResponse } from '../Service/invite.service';
import { DepartmentService } from '../Service/department-service';
import { Department } from '../Models/Department';

@Component({
  selector: 'app-invite',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './invite.component.html',
  styleUrl: './invite.component.css'
})
export class InviteComponent implements OnInit {
  invites: InviteResponse[] = [];
  departments: Department[] = [];
  showForm = false;
  
  newInvite: CreateInviteDto = {
    email: '',
    roleId: 0,
    departmentId: 0
  };

  roles = [
    { id: 1, name: 'Admin' },
    { id: 2, name: 'HR' },
    { id: 3, name: 'Manager' },
    { id: 4, name: 'Developer' },
    { id: 5, name: 'Tester' }
  ];

  constructor(
    private inviteService: InviteService,
    private departmentService: DepartmentService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadInvites();
    this.loadDepartments();
  }

  loadInvites(): void {
    this.inviteService.getAllInvites().subscribe({
      next: (data) => {
        this.invites = data.filter(invite => invite.status !== 'Used' && invite.status !== 'Approved');
      },
      error: (err) => console.error('Error loading invites', err)
    });
  }

  loadDepartments(): void {
    this.departmentService.getDepartments().subscribe({
      next: (data) => this.departments = data,
      error: (err) => console.error('Error loading departments', err)
    });
  }

  onCreateInvite(): void {
    this.showForm = true;
    this.newInvite = {
      email: '',
      roleId: 0,
      departmentId: 0
    };
  }

  onSaveInvite(): void {
    if (!this.newInvite.email || !this.newInvite.roleId || !this.newInvite.departmentId) {
      alert('Please fill all fields');
      return;
    }

    this.inviteService.createInvite(this.newInvite).subscribe({
      next: (response) => {
        alert(`Invite created successfully!\n\nInvite Code: ${response.inviteCode}\n\nShare this code with ${response.email}`);
        this.loadInvites();
        this.showForm = false;
      },
      error: (err) => {
        console.error('Error creating invite', err);
        alert('Error creating invite');
      }
    });
  }

  onCancel(): void {
    this.showForm = false;
  }

  goBackToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}