import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Project } from '../Models/Project';
import { Department } from '../Models/Department';
import { Employee } from '../Models/Employee';
import { ProjectService } from '../Service/project-service';
import { DepartmentService } from '../Service/department-service';
import { EmployeeService } from '../Service/EmployeeService';
import { AuthService } from '../Service/auth-service';

@Component({
  selector: 'app-project',
    imports: [CommonModule, FormsModule],
  templateUrl: './project.html',
  styleUrls: ['./project.css']
})
export class ProjectComponent implements OnInit {
  projects: Project[] = [];
  departments: Department[] = [];
  selectedProject: Project | null = null;
  selectedFile: File | null = null;
  showForm = false;
  showDetails = false;
  role: string | null = null;
  currentEmployeeId: number = 0;
  currentUserDepartmentId: number = 0;

  constructor(
    private projectService: ProjectService,
    private departmentService: DepartmentService,
    private router: Router,
    public authService: AuthService,
    private employeeService: EmployeeService
  ) {}

  ngOnInit(): void {
    this.role = this.authService.getRole();
    this.currentEmployeeId = Number(this.authService.getEmployeeId());
    this.loadProjects();
    this.loadDepartments();
  }

loadProjects(): void {
  console.log('Loading projects for role:', this.role);
  this.projectService.getAll().subscribe({
    next: (data) => {
      console.log('Projects API response:', data);
      const activeProjects = data.filter(p => p.isActive);
      console.log('Active projects:', activeProjects);
      
      if (this.role === 'Developer' || this.role === 'Tester') {
        let userDepartmentId = 1;
        if (this.currentEmployeeId === 6) userDepartmentId = 1;
        if (this.currentEmployeeId === 7) userDepartmentId = 2;
        this.currentUserDepartmentId = userDepartmentId;
        this.projects = activeProjects.filter(project => 
          project.departmentId === userDepartmentId ||
          (project.assignedEmployeeIds && project.assignedEmployeeIds.includes(this.currentEmployeeId))
        );
      } else {
        this.projects = activeProjects;
        console.log('Final projects for HR/Admin/Manager:', this.projects);
        this.employeeService.getEmployees().subscribe({
          next: (employees) => {
            const currentEmployee = employees.find(emp => emp.employeeId === this.currentEmployeeId);
            this.currentUserDepartmentId = currentEmployee?.departmentId || 0;
          },
          error: () => this.currentUserDepartmentId = 0
        });
      }
    },
    error: (err) => {
      console.error('Error loading projects:', err);
      console.error('HTTP Status:', err.status);
      if (err.status === 404) {
        console.log('Project API not found, using sample data');
        this.loadSampleProjects();
      }
    }
  });
}


  loadDepartments(): void {
    this.departmentService.getDepartments().subscribe({
      next: (res) => this.departments = res,
      error: (err) => console.error('Error loading departments', err)
    });
  }

  addProject(): void {
    this.selectedProject = {
      projectName: '',
      description: '',
      startDate: new Date().toISOString().substring(0,10),
      status: 'Ongoing',
      departmentId: 0,
      isActive: true,
      assignedEmployeeIds: [],
      isApproved: false
    };
    this.showDetails = false;
    this.showForm = true;
  }

  editProject(project: Project): void {
    this.selectedProject = { ...project };
    // Convert dates for form inputs
    if (this.selectedProject.startDate) {
      this.selectedProject.startDate = this.selectedProject.startDate.split('T')[0];
    }
    if (this.selectedProject.endDate) {
      this.selectedProject.endDate = this.selectedProject.endDate.split('T')[0];
    }
    this.showDetails = false;
    this.showForm = true;
  }

  onProjectClick(project: Project): void {
    this.selectedProject = { ...project };
    this.showDetails = true;
  }

  closeDetails(): void {
    this.showDetails = false;
    this.selectedProject = null;
  }

  deleteProject(id: number): void {
   if (confirm('Are you sure you want to delete this project?')) {
    this.projectService.delete(id).subscribe({
      next: () => {
        console.log(`Project ${id} deleted ✅`);
        this.loadProjects();
      },
      error: (err) => console.error('Error deleting project ❌', err)
    });
  }
  }

  onFileSelected(event: any): void {
    // Remove file selection since we're not using images
    // this.selectedFile = event.target.files[0];
  }

  onSave(): void {
    if (!this.selectedProject) return;

    if (!this.selectedProject.projectId) {
      this.projectService.create(this.selectedProject, this.selectedFile!).subscribe({
        next: () => {
          this.loadProjects();
          this.cancelForm();
        },
        error: (err) => console.error('Error creating project', err)
      });
    } else {
      this.projectService.update(this.selectedProject.projectId, this.selectedProject, this.selectedFile!).subscribe({
        next: () => {
          this.loadProjects();
          this.cancelForm();
        },
        error: (err) => console.error('Error updating project', err)
      });
    }
  }

  cancelForm(): void {
    this.selectedProject = null;
    this.selectedFile = null;
    this.showForm = false;
  }

  canAddProject(): boolean {
    return this.role === 'Admin' || this.role === 'Manager';
  }

  canEditProject(): boolean {
    return this.role === 'Admin' || this.role === 'Manager';
  }

  canDeleteProject(): boolean {
    return this.role === 'Admin' || this.role === 'Manager';
  }

  getProjectSummary(project: Project): string {
    const statusText = project.status || 'Unknown';
    const deptText = project.departmentName || 'No Department';
    return `${statusText} • ${deptText}`;
  }

  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'completed': return 'status-completed';
      case 'ongoing': return 'status-ongoing';
      case 'on hold': return 'status-hold';
      default: return 'status-unknown';
    }
  }

  getProjectDuration(project: Project): string {
    if (!project.startDate) return 'Duration not specified';
    
    const start = new Date(project.startDate);
    const end = project.endDate ? new Date(project.endDate) : new Date();
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) {
      return `${diffDays} days`;
    } else if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      return `${months} month${months > 1 ? 's' : ''}`;
    } else {
      const years = Math.floor(diffDays / 365);
      const remainingMonths = Math.floor((diffDays % 365) / 30);
      return `${years} year${years > 1 ? 's' : ''}${remainingMonths > 0 ? ` ${remainingMonths} month${remainingMonths > 1 ? 's' : ''}` : ''}`;
    }
  }

  getProjectProgress(project: Project): number {
    if (!project.startDate || project.status === 'Completed') {
      return project.status === 'Completed' ? 100 : 0;
    }
    
    const start = new Date(project.startDate);
    const end = project.endDate ? new Date(project.endDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // Default 30 days if no end date
    const now = new Date();
    
    if (now < start) return 0;
    if (now > end) return 100;
    
    const totalDuration = end.getTime() - start.getTime();
    const elapsed = now.getTime() - start.getTime();
    
    return Math.round((elapsed / totalDuration) * 100);
  }

  getProjectTypeIcon(projectName: string): string {
    const name = projectName.toLowerCase();
    if (name.includes('web') || name.includes('website')) return 'fas fa-globe';
    if (name.includes('mobile') || name.includes('app')) return 'fas fa-mobile-alt';
    if (name.includes('api') || name.includes('backend')) return 'fas fa-server';
    if (name.includes('database') || name.includes('db')) return 'fas fa-database';
    if (name.includes('ui') || name.includes('design')) return 'fas fa-paint-brush';
    if (name.includes('test') || name.includes('qa')) return 'fas fa-vial';
    return 'fas fa-project-diagram';
  }

  getProjectTemplates(): any[] {
    return [
      {
        name: 'E-Commerce Website',
        description: 'A comprehensive e-commerce platform featuring user authentication, product catalog, shopping cart, payment integration, order management, and admin dashboard. Built with modern web technologies to provide seamless shopping experience across all devices.',
        type: 'Web Development'
      },
      {
        name: 'Mobile Banking App',
        description: 'Secure mobile banking application with features including account management, fund transfers, bill payments, transaction history, budgeting tools, and biometric authentication. Designed for iOS and Android platforms with robust security measures.',
        type: 'Mobile Development'
      },
      {
        name: 'Customer Management System',
        description: 'Enterprise-level CRM system for managing customer relationships, sales pipeline, lead tracking, communication history, reporting and analytics. Includes integration with email marketing tools and social media platforms.',
        type: 'Enterprise Software'
      },
      {
        name: 'Inventory Management API',
        description: 'RESTful API service for inventory management with real-time stock tracking, automated reorder points, supplier management, barcode scanning integration, and comprehensive reporting. Supports multi-location inventory tracking.',
        type: 'Backend Development'
      },
      {
        name: 'Data Analytics Dashboard',
        description: 'Interactive business intelligence dashboard providing real-time data visualization, custom reporting, KPI tracking, and predictive analytics. Features drag-and-drop report builder and automated alert system.',
        type: 'Data Analytics'
      },
      {
        name: 'Learning Management System',
        description: 'Comprehensive LMS platform for online education with course creation tools, student progress tracking, interactive assessments, discussion forums, video conferencing integration, and certification management.',
        type: 'Educational Technology'
      },
      {
        name: 'Healthcare Portal',
        description: 'Patient management system with appointment scheduling, medical records management, prescription tracking, telemedicine capabilities, insurance processing, and HIPAA-compliant data security.',
        type: 'Healthcare Technology'
      },
      {
        name: 'Project Management Tool',
        description: 'Collaborative project management platform with task assignment, timeline tracking, resource allocation, team communication, file sharing, time tracking, and comprehensive project reporting.',
        type: 'Productivity Software'
      },
      {
        name: 'Support Ticketing System',
        description: 'Comprehensive customer support platform featuring ticket creation and tracking, priority-based queue management, automated routing, SLA monitoring, knowledge base integration, live chat support, customer satisfaction surveys, and detailed analytics. Includes multi-channel support (email, phone, chat), escalation workflows, agent performance tracking, and customizable ticket fields for efficient issue resolution.',
        type: 'Customer Support'
      },
      {
        name: 'Enterprise Digital Transformation',
        description: 'Large-scale digital transformation initiative for Fortune 500 client, encompassing cloud migration strategy, legacy system modernization, data analytics implementation, and process automation. Project includes stakeholder management across multiple business units, risk assessment and mitigation, change management framework, technology roadmap development, and ROI measurement. Deliverables include strategic recommendations, implementation roadmap, training programs, and post-implementation support with measurable business outcomes.',
        type: 'Enterprise Consulting'
      }
    ];
  }

  fillProjectTemplate(template: any): void {
    if (this.selectedProject) {
      this.selectedProject.projectName = template.name;
      this.selectedProject.description = template.description;
    }
  }

  isMyProject(project: Project): boolean {
    return project.departmentId === this.currentUserDepartmentId || 
           (project.assignedEmployeeIds && project.assignedEmployeeIds.includes(this.currentEmployeeId));
  }

  loadSampleProjects(): void {
    this.projects = [
      {
        projectId: 1,
        projectName: 'E-Commerce Website',
        description: 'Online shopping platform',
        startDate: '2024-01-01',
        endDate: '2024-06-01',
        status: 'Ongoing',
        departmentId: 1,
        departmentName: 'IT Department',
        isActive: true,
        assignedEmployeeIds: [1, 2],
        isApproved: true
      },
      {
        projectId: 2,
        projectName: 'Mobile Banking App',
        description: 'Secure mobile banking solution',
        startDate: '2024-02-01',
        endDate: '2024-08-01',
        status: 'Ongoing',
        departmentId: 1,
        departmentName: 'IT Department',
        isActive: true,
        assignedEmployeeIds: [3, 4],
        isApproved: true
      },
      {
        projectId: 3,
        projectName: 'HR Management System',
        description: 'Employee management platform',
        startDate: '2024-03-01',
        endDate: '2024-09-01',
        status: 'Ongoing',
        departmentId: 2,
        departmentName: 'HR Department',
        isActive: true,
        assignedEmployeeIds: [5, 6],
        isApproved: true
      }
    ];
    console.log('Loaded sample projects:', this.projects);
  }

  goBackToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}
