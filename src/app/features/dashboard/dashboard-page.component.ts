import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { HrmsDataService, LeaveBalance } from '../../core/services/hrms-data.service';

type Panel = 'leave' | 'payslip' | 'profile' | null;

@Component({
  selector: 'app-dashboard-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.css'
})
export class DashboardPageComponent {
  private readonly authService = inject(AuthService);
  private readonly hrmsDataService = inject(HrmsDataService);
  private readonly router = inject(Router);

  protected readonly activePanel = signal<Panel>(null);
  protected readonly profileMessage = signal('');
  protected readonly leaveMessage = signal('');

  protected leaveType = 'Annual Leave';
  protected leaveDays = 1;
  protected leaveStart = '';
  protected leaveEnd = '';
  protected leaveReason = '';

  protected profileFirstName = '';
  protected profileLastName = '';
  protected profilePhone = '';

  protected readonly leaveBalances = this.hrmsDataService.leaveBalances;
  protected readonly announcements = this.hrmsDataService.announcements;
  protected readonly todos = this.hrmsDataService.todos;
  protected readonly birthdays = this.hrmsDataService.birthdays;
  protected readonly leaveRequests = this.hrmsDataService.leaveRequests;
  protected readonly payslipRows = this.hrmsDataService.payslipRows;
  protected readonly user = this.authService.currentUser;

  protected readonly payslipTotals = computed(() => {
    const rows = this.payslipRows();
    const amount = rows.reduce((sum, row) => sum + row.amount, 0);
    const deduction = rows.reduce((sum, row) => sum + row.deduction, 0);

    return {
      amount,
      deduction,
      total: amount - deduction
    };
  });

  constructor() {
    this.prefillProfile();
  }

  protected setPanel(panel: Panel): void {
    this.activePanel.set(panel);
    this.leaveMessage.set('');
    this.profileMessage.set('');
  }

  protected getProgressWidth(leave: LeaveBalance): string {
    const percent = Math.min((leave.used / leave.total) * 100, 100);
    return `${percent}%`;
  }

  protected submitLeave(): void {
    const result = this.hrmsDataService.applyLeave({
      type: this.leaveType,
      days: this.leaveDays,
      startDate: this.leaveStart,
      endDate: this.leaveEnd,
      reason: this.leaveReason
    });

    this.leaveMessage.set(result.message);

    if (result.ok) {
      this.leaveDays = 1;
      this.leaveStart = '';
      this.leaveEnd = '';
      this.leaveReason = '';
    }
  }

  protected saveProfile(): void {
    this.authService.updateCurrentUser({
      firstName: this.profileFirstName,
      lastName: this.profileLastName,
      phone: this.profilePhone
    });

    this.profileMessage.set('Profile updated successfully.');
  }

  protected toggleTodo(index: number): void {
    this.hrmsDataService.toggleTodo(index);
  }

  protected sendWish(index: number): void {
    this.hrmsDataService.sendWish(index);
  }

  protected logout(): void {
    this.authService.logout();
    void this.router.navigateByUrl('/login');
  }

  private prefillProfile(): void {
    const currentUser = this.user();
    if (!currentUser) {
      return;
    }

    this.profileFirstName = currentUser.firstName;
    this.profileLastName = currentUser.lastName;
    this.profilePhone = currentUser.phone;
  }
}
