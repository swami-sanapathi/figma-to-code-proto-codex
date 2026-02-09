import { Injectable, signal } from '@angular/core';

export interface LeaveBalance {
  type: string;
  used: number;
  total: number;
}

export interface LeaveRequest {
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface PayslipRow {
  label: string;
  amount: number;
  deduction: number;
}

@Injectable({ providedIn: 'root' })
export class HrmsDataService {
  readonly leaveBalances = signal<LeaveBalance[]>([
    { type: 'Annual Leave', used: 10, total: 60 },
    { type: 'Sick Leave', used: 0, total: 10 },
    { type: 'Compassionate Leave', used: 8, total: 15 }
  ]);

  readonly announcements = signal<string[]>([
    'Welcome Saron - We have a new staff joining us',
    'Sendforth for Project Manager: Kindly gather at the meeting hall',
    'Marriage Alert',
    'Office Space Update'
  ]);

  readonly todos = signal([
    { text: 'Complete onboarding document upload', done: false },
    { text: 'Follow up on clients on documents', done: false },
    { text: 'Design wireframes for LMS', done: false },
    { text: 'Create case study for next IT project', done: false }
  ]);

  readonly birthdays = signal([
    { text: 'Biruk Kidan’s Day - April 25th', wished: false },
    { text: 'Lidiya Mamo’s Day - May 03rd', wished: false },
    { text: 'Meron Getachew’s Day - May 10th', wished: false },
    { text: 'Yonas Tekle’s Day - May 18th', wished: false },
    { text: 'Hawi Assefa’s Day - May 22nd', wished: false }
  ]);

  readonly leaveRequests = signal<LeaveRequest[]>([]);

  readonly payslipRows = signal<PayslipRow[]>([
    { label: 'Basic Wage', amount: 150000, deduction: 30000 },
    { label: 'Tax', amount: 15000, deduction: 3000 },
    { label: 'Pension', amount: 15000, deduction: 3000 }
  ]);

  toggleTodo(index: number): void {
    this.todos.update((list) =>
      list.map((item, i) =>
        i === index
          ? {
              ...item,
              done: !item.done
            }
          : item
      )
    );
  }

  sendWish(index: number): void {
    this.birthdays.update((list) =>
      list.map((item, i) =>
        i === index
          ? {
              ...item,
              wished: true
            }
          : item
      )
    );
  }

  applyLeave(request: Omit<LeaveRequest, 'status'>): { ok: boolean; message: string } {
    const balance = this.leaveBalances().find((entry) => entry.type === request.type);

    if (!balance) {
      return { ok: false, message: 'Unknown leave type.' };
    }

    if (balance.used + request.days > balance.total) {
      return { ok: false, message: `Insufficient balance for ${request.type}.` };
    }

    this.leaveBalances.update((list) =>
      list.map((entry) =>
        entry.type === request.type
          ? {
              ...entry,
              used: entry.used + request.days
            }
          : entry
      )
    );

    this.leaveRequests.update((list) => [
      {
        ...request,
        status: 'Pending'
      },
      ...list
    ]);

    return { ok: true, message: 'Leave request submitted.' };
  }
}
