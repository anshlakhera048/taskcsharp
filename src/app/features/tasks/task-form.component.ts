import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TaskItem } from '../../models/task.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="form-overlay">
      <div class="form-card">
        <h3>{{ task ? 'Edit Task' : 'New Task' }}</h3>
        <form [formGroup]="taskForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="title">Title</label>
            <input id="title" type="text" formControlName="title" placeholder="Task title">
            <div class="error" *ngIf="taskForm.get('title')?.touched && taskForm.get('title')?.errors?.['required']">
              Title is required
            </div>
          </div>
          <div class="form-group">
            <label for="description">Description</label>
            <textarea id="description" formControlName="description" rows="3" placeholder="Task description"></textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="status">Status</label>
              <select id="status" formControlName="status">
                <option value="Todo">Todo</option>
                <option value="InProgress">In Progress</option>
                <option value="Done">Done</option>
              </select>
            </div>
            <div class="form-group">
              <label for="priority">Priority</label>
              <select id="priority" formControlName="priority">
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label for="dueDate">Due Date</label>
            <input id="dueDate" type="date" formControlName="dueDate">
          </div>
          <div class="form-actions">
            <button type="button" class="btn-cancel" (click)="cancel.emit()">Cancel</button>
            <button type="submit" class="btn-save" [disabled]="taskForm.invalid">Save</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .form-overlay {
      background: rgba(0,0,0,0.3); position: fixed; top: 0; left: 0;
      right: 0; bottom: 0; display: flex; justify-content: center; align-items: center;
      z-index: 1000;
    }
    .form-card {
      background: white; padding: 2rem; border-radius: 8px; width: 100%; max-width: 500px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.15);
    }
    h3 { margin: 0 0 1.5rem 0; color: #333; }
    .form-group { margin-bottom: 1rem; }
    label { display: block; margin-bottom: 0.25rem; font-weight: 500; color: #555; }
    input, textarea, select {
      width: 100%; padding: 0.75rem; border: 1px solid #ddd; border-radius: 4px;
      font-size: 1rem; box-sizing: border-box; font-family: inherit;
    }
    .form-row { display: flex; gap: 1rem; }
    .form-row .form-group { flex: 1; }
    .error { color: #e74c3c; font-size: 0.85rem; margin-top: 0.25rem; }
    .form-actions { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1rem; }
    .btn-cancel {
      padding: 0.5rem 1rem; background: #6c757d; color: white;
      border: none; border-radius: 4px; cursor: pointer;
    }
    .btn-save {
      padding: 0.5rem 1rem; background: #4a90d9; color: white;
      border: none; border-radius: 4px; cursor: pointer;
    }
    .btn-save:disabled { opacity: 0.6; cursor: not-allowed; }
  `]
})
export class TaskFormComponent implements OnInit {
  @Input() task: TaskItem | null = null;
  @Output() save = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();

  taskForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.taskForm = this.fb.group({
      title: [this.task?.title || '', Validators.required],
      description: [this.task?.description || ''],
      status: [this.task?.status || 'Todo'],
      priority: [this.task?.priority || 'Medium'],
      dueDate: [this.task?.dueDate ? this.task.dueDate.split('T')[0] : '']
    });
  }

  onSubmit(): void {
    if (this.taskForm.invalid) return;
    const value = { ...this.taskForm.value };
    value.dueDate = value.dueDate ? new Date(value.dueDate).toISOString() : null;
    this.save.emit(value);
  }
}
