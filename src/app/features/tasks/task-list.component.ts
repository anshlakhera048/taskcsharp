import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TaskService } from '../../services/task.service';
import { AuthService } from '../../services/auth.service';
import { TaskItem, PagedResponse } from '../../models/task.model';
import { TaskFormComponent } from './task-form.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TaskFormComponent],
  template: `
    <div class="dashboard">
      <div class="header">
        <h1>My Tasks</h1>
        <div class="header-actions">
          <span class="user-info">{{ currentUser?.name }} ({{ currentUser?.role }})</span>
          <button class="btn-secondary" *ngIf="currentUser?.role === 'Admin'" (click)="goToUsers()">Manage Users</button>
          <button class="btn-logout" (click)="logout()">Logout</button>
        </div>
      </div>

      <div class="filters">
        <form [formGroup]="filterForm">
          <select formControlName="status" (change)="loadTasks()">
            <option value="">All Statuses</option>
            <option value="Todo">Todo</option>
            <option value="InProgress">In Progress</option>
            <option value="Done">Done</option>
          </select>
          <select formControlName="priority" (change)="loadTasks()">
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </form>
        <button class="btn-primary" (click)="showCreateForm()">+ New Task</button>
      </div>

      <app-task-form
        *ngIf="showForm"
        [task]="editingTask"
        (save)="onSave($event)"
        (cancel)="onCancel()">
      </app-task-form>

      <div class="loading" *ngIf="loading">Loading tasks...</div>

      <div class="task-list" *ngIf="pagedResponse && !loading">
        <div class="task-card" *ngFor="let task of pagedResponse.items">
          <div class="task-header">
            <h3>{{ task.title }}</h3>
            <div class="task-actions">
              <button class="btn-edit" (click)="editTask(task)">Edit</button>
              <button class="btn-delete" (click)="deleteTask(task.id)">Delete</button>
            </div>
          </div>
          <p class="task-desc">{{ task.description }}</p>
          <div class="task-meta">
            <span class="badge" [ngClass]="'status-' + task.status.toLowerCase()">{{ task.status }}</span>
            <span class="badge" [ngClass]="'priority-' + task.priority.toLowerCase()">{{ task.priority }}</span>
            <span *ngIf="task.dueDate" class="due-date">Due: {{ task.dueDate | date:'mediumDate' }}</span>
          </div>
        </div>

        <div class="no-tasks" *ngIf="pagedResponse.items.length === 0">
          <p>No tasks found. Create your first task!</p>
        </div>

        <div class="pagination" *ngIf="pagedResponse.totalPages > 1">
          <button [disabled]="!pagedResponse.hasPrevious" (click)="changePage(currentPage - 1)">&laquo; Previous</button>
          <span>Page {{ currentPage }} of {{ pagedResponse.totalPages }}</span>
          <button [disabled]="!pagedResponse.hasNext" (click)="changePage(currentPage + 1)">Next &raquo;</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { max-width: 900px; margin: 0 auto; padding: 2rem; }
    .header {
      display: flex; justify-content: space-between; align-items: center;
      margin-bottom: 1.5rem;
    }
    .header h1 { color: #333; margin: 0; }
    .header-actions { display: flex; gap: 0.5rem; align-items: center; }
    .user-info { color: #666; font-size: 0.9rem; margin-right: 0.5rem; }
    .filters {
      display: flex; justify-content: space-between; align-items: center;
      margin-bottom: 1.5rem; gap: 1rem;
    }
    .filters form { display: flex; gap: 0.5rem; }
    select {
      padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px;
      font-size: 0.9rem;
    }
    .btn-primary {
      padding: 0.5rem 1rem; background: #4a90d9; color: white;
      border: none; border-radius: 4px; cursor: pointer; font-size: 0.9rem;
    }
    .btn-primary:hover { background: #357abd; }
    .btn-secondary {
      padding: 0.5rem 1rem; background: #6c757d; color: white;
      border: none; border-radius: 4px; cursor: pointer; font-size: 0.9rem;
    }
    .btn-secondary:hover { background: #545b62; }
    .btn-logout {
      padding: 0.5rem 1rem; background: #e74c3c; color: white;
      border: none; border-radius: 4px; cursor: pointer; font-size: 0.9rem;
    }
    .btn-logout:hover { background: #c0392b; }
    .task-card {
      background: white; border-radius: 8px; padding: 1.25rem;
      margin-bottom: 1rem; box-shadow: 0 1px 4px rgba(0,0,0,0.1);
    }
    .task-header { display: flex; justify-content: space-between; align-items: flex-start; }
    .task-header h3 { margin: 0 0 0.5rem 0; color: #333; }
    .task-actions { display: flex; gap: 0.5rem; }
    .btn-edit {
      padding: 0.25rem 0.75rem; background: #f0ad4e; color: white;
      border: none; border-radius: 4px; cursor: pointer; font-size: 0.85rem;
    }
    .btn-delete {
      padding: 0.25rem 0.75rem; background: #e74c3c; color: white;
      border: none; border-radius: 4px; cursor: pointer; font-size: 0.85rem;
    }
    .task-desc { color: #666; margin: 0 0 0.75rem 0; }
    .task-meta { display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; }
    .badge {
      padding: 0.2rem 0.6rem; border-radius: 12px; font-size: 0.8rem;
      font-weight: 500;
    }
    .status-todo { background: #e3f2fd; color: #1565c0; }
    .status-inprogress { background: #fff3e0; color: #e65100; }
    .status-done { background: #e8f5e9; color: #2e7d32; }
    .priority-low { background: #f1f8e9; color: #558b2f; }
    .priority-medium { background: #fff8e1; color: #f9a825; }
    .priority-high { background: #fbe9e7; color: #d84315; }
    .priority-critical { background: #fce4ec; color: #c62828; }
    .due-date { color: #888; font-size: 0.85rem; }
    .no-tasks { text-align: center; padding: 2rem; color: #888; }
    .loading { text-align: center; padding: 2rem; color: #666; }
    .pagination {
      display: flex; justify-content: center; align-items: center;
      gap: 1rem; margin-top: 1rem;
    }
    .pagination button {
      padding: 0.5rem 1rem; border: 1px solid #ddd; background: white;
      border-radius: 4px; cursor: pointer;
    }
    .pagination button:disabled { opacity: 0.5; cursor: not-allowed; }
  `]
})
export class TaskListComponent implements OnInit {
  pagedResponse: PagedResponse<TaskItem> | null = null;
  filterForm: FormGroup;
  showForm = false;
  editingTask: TaskItem | null = null;
  currentPage = 1;
  currentUser: { name: string; role: string } | null = null;
  loading = false;

  private destroyRef = inject(DestroyRef);

  constructor(
    private taskService: TaskService,
    private authService: AuthService,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.filterForm = this.fb.group({
      status: [''],
      priority: ['']
    });
  }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading = true;
    const { status, priority } = this.filterForm.value;
    this.taskService.getTasks(this.currentPage, 10, status || undefined, priority || undefined)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: response => { this.pagedResponse = response; this.loading = false; },
        error: () => { this.loading = false; }
      });
  }

  showCreateForm(): void {
    this.editingTask = null;
    this.showForm = true;
  }

  editTask(task: TaskItem): void {
    this.editingTask = task;
    this.showForm = true;
  }

  deleteTask(id: number): void {
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.deleteTask(id).subscribe(() => this.loadTasks());
    }
  }

  onSave(data: any): void {
    if (this.editingTask) {
      this.taskService.updateTask(this.editingTask.id, data).subscribe(() => {
        this.showForm = false;
        this.editingTask = null;
        this.loadTasks();
      });
    } else {
      this.taskService.createTask(data).subscribe(() => {
        this.showForm = false;
        this.loadTasks();
      });
    }
  }

  onCancel(): void {
    this.showForm = false;
    this.editingTask = null;
  }

  changePage(page: number): void {
    this.currentPage = page;
    this.loadTasks();
  }

  goToUsers(): void {
    this.router.navigate(['/users']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
