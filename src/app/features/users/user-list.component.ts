import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { UserService } from '../../services/user.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="container">
      <div class="header">
        <h1>User Management</h1>
        <div class="header-actions">
          <button class="btn-secondary" (click)="goBack()">Back to Tasks</button>
        </div>
      </div>

      <button class="btn-primary" (click)="showCreateForm()" *ngIf="!showForm">+ New User</button>

      <div class="form-card" *ngIf="showForm">
        <h3>{{ editingUser ? 'Edit User' : 'Create User' }}</h3>
        <form [formGroup]="userForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="name">Name</label>
            <input id="name" type="text" formControlName="name">
            <div class="error" *ngIf="userForm.get('name')?.touched && userForm.get('name')?.errors?.['required']">
              Name is required
            </div>
          </div>
          <div class="form-group">
            <label for="email">Email</label>
            <input id="email" type="email" formControlName="email">
            <div class="error" *ngIf="userForm.get('email')?.touched && userForm.get('email')?.errors?.['required']">
              Email is required
            </div>
            <div class="error" *ngIf="userForm.get('email')?.touched && userForm.get('email')?.errors?.['email']">
              Invalid email format
            </div>
          </div>
          <div class="form-group" *ngIf="!editingUser">
            <label for="password">Password</label>
            <input id="password" type="password" formControlName="password">
            <div class="error" *ngIf="userForm.get('password')?.touched && userForm.get('password')?.errors?.['required']">
              Password is required
            </div>
            <div class="error" *ngIf="userForm.get('password')?.touched && userForm.get('password')?.errors?.['minlength']">
              Minimum 6 characters
            </div>
          </div>
          <div class="form-group">
            <label for="role">Role</label>
            <select id="role" formControlName="role">
              <option value="User">User</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          <div class="error server-error" *ngIf="errorMessage">{{ errorMessage }}</div>
          <div class="form-actions">
            <button type="button" class="btn-cancel" (click)="cancelForm()">Cancel</button>
            <button type="submit" class="btn-save" [disabled]="userForm.invalid">Save</button>
          </div>
        </form>
      </div>

      <table class="user-table" *ngIf="users.length > 0">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let user of users">
            <td>{{ user.id }}</td>
            <td>{{ user.name }}</td>
            <td>{{ user.email }}</td>
            <td><span class="badge" [ngClass]="'role-' + user.role.toLowerCase()">{{ user.role }}</span></td>
            <td>
              <button class="btn-edit" (click)="editUser(user)">Edit</button>
              <button class="btn-delete" (click)="deleteUser(user.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .container { max-width: 900px; margin: 0 auto; padding: 2rem; }
    .header {
      display: flex; justify-content: space-between; align-items: center;
      margin-bottom: 1.5rem;
    }
    .header h1 { color: #333; margin: 0; }
    .btn-primary {
      padding: 0.5rem 1rem; background: #4a90d9; color: white;
      border: none; border-radius: 4px; cursor: pointer; margin-bottom: 1rem;
    }
    .btn-secondary {
      padding: 0.5rem 1rem; background: #6c757d; color: white;
      border: none; border-radius: 4px; cursor: pointer;
    }
    .form-card {
      background: white; padding: 1.5rem; border-radius: 8px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.1); margin-bottom: 1.5rem;
    }
    .form-card h3 { margin: 0 0 1rem 0; }
    .form-group { margin-bottom: 1rem; }
    label { display: block; margin-bottom: 0.25rem; font-weight: 500; color: #555; }
    input, select {
      width: 100%; padding: 0.75rem; border: 1px solid #ddd; border-radius: 4px;
      font-size: 1rem; box-sizing: border-box;
    }
    .error { color: #e74c3c; font-size: 0.85rem; margin-top: 0.25rem; }
    .server-error { margin-bottom: 1rem; }
    .form-actions { display: flex; justify-content: flex-end; gap: 0.5rem; }
    .btn-cancel { padding: 0.5rem 1rem; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; }
    .btn-save { padding: 0.5rem 1rem; background: #4a90d9; color: white; border: none; border-radius: 4px; cursor: pointer; }
    .btn-save:disabled { opacity: 0.6; }
    .user-table {
      width: 100%; background: white; border-radius: 8px; overflow: hidden;
      box-shadow: 0 1px 4px rgba(0,0,0,0.1); border-collapse: collapse;
    }
    th { background: #f8f9fa; padding: 0.75rem; text-align: left; color: #555; border-bottom: 2px solid #dee2e6; }
    td { padding: 0.75rem; border-bottom: 1px solid #eee; }
    .badge { padding: 0.2rem 0.6rem; border-radius: 12px; font-size: 0.8rem; }
    .role-admin { background: #e8eaf6; color: #283593; }
    .role-user { background: #e8f5e9; color: #2e7d32; }
    .btn-edit { padding: 0.25rem 0.75rem; background: #f0ad4e; color: white; border: none; border-radius: 4px; cursor: pointer; margin-right: 0.5rem; }
    .btn-delete { padding: 0.25rem 0.75rem; background: #e74c3c; color: white; border: none; border-radius: 4px; cursor: pointer; }
  `]
})
export class UserListComponent implements OnInit {
  users: User[] = [];
  showForm = false;
  editingUser: User | null = null;
  userForm!: FormGroup;
  errorMessage = '';
  loading = false;

  private destroyRef = inject(DestroyRef);

  constructor(
    private userService: UserService,
    private fb: FormBuilder,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUsers();
    this.initForm();
  }

  loadUsers(): void {
    this.loading = true;
    this.userService.getUsers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: users => { this.users = users; this.loading = false; },
        error: () => { this.loading = false; }
      });
  }

  initForm(): void {
    this.userForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['User']
    });
  }

  showCreateForm(): void {
    this.editingUser = null;
    this.initForm();
    this.showForm = true;
  }

  editUser(user: User): void {
    this.editingUser = user;
    this.userForm = this.fb.group({
      name: [user.name, Validators.required],
      email: [user.email, [Validators.required, Validators.email]],
      password: [''],
      role: [user.role]
    });
    this.showForm = true;
  }

  deleteUser(id: number): void {
    if (confirm('Are you sure you want to delete this user?')) {
      this.userService.deleteUser(id).subscribe(() => this.loadUsers());
    }
  }

  onSubmit(): void {
    if (this.userForm.invalid) return;
    this.errorMessage = '';

    if (this.editingUser) {
      const { name, email, role } = this.userForm.value;
      this.userService.updateUser(this.editingUser.id, { name, email, role }).subscribe({
        next: () => { this.showForm = false; this.loadUsers(); },
        error: (err) => this.errorMessage = err.error?.message || 'Update failed'
      });
    } else {
      this.userService.createUser(this.userForm.value).subscribe({
        next: () => { this.showForm = false; this.loadUsers(); },
        error: (err) => this.errorMessage = err.error?.message || 'Creation failed'
      });
    }
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingUser = null;
  }

  goBack(): void {
    this.router.navigate(['/tasks']);
  }
}
