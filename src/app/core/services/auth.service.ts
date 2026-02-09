import { Injectable, computed, signal } from '@angular/core';

export interface UserAccount {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
}

const USERS_KEY = 'hrms_users';
const SESSION_KEY = 'hrms_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly users = signal<UserAccount[]>(this.loadUsers());
  private readonly sessionEmail = signal<string | null>(localStorage.getItem(SESSION_KEY));

  readonly currentUser = computed(() =>
    this.users().find((user) => user.email === this.sessionEmail()) ?? null
  );

  readonly isAuthenticated = computed(() => this.currentUser() !== null);

  register(account: UserAccount): { ok: boolean; message: string } {
    const exists = this.users().some((user) => user.email.toLowerCase() === account.email.toLowerCase());

    if (exists) {
      return { ok: false, message: 'Account already exists for this email.' };
    }

    const nextUsers = [...this.users(), account];
    this.users.set(nextUsers);
    localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers));

    return { ok: true, message: 'Account created successfully.' };
  }

  login(email: string, password: string): { ok: boolean; message: string } {
    const user = this.users().find(
      (entry) => entry.email.toLowerCase() === email.toLowerCase() && entry.password === password
    );

    if (!user) {
      return { ok: false, message: 'Invalid email or password.' };
    }

    this.sessionEmail.set(user.email);
    localStorage.setItem(SESSION_KEY, user.email);

    return { ok: true, message: 'Login successful.' };
  }

  updateCurrentUser(payload: Partial<UserAccount>): void {
    const email = this.sessionEmail();
    if (!email) {
      return;
    }

    const nextUsers = this.users().map((user) =>
      user.email === email
        ? {
            ...user,
            ...payload
          }
        : user
    );

    this.users.set(nextUsers);
    localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers));

    if (payload.email && payload.email !== email) {
      this.sessionEmail.set(payload.email);
      localStorage.setItem(SESSION_KEY, payload.email);
    }
  }

  logout(): void {
    this.sessionEmail.set(null);
    localStorage.removeItem(SESSION_KEY);
  }

  private loadUsers(): UserAccount[] {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      const seed: UserAccount[] = [
        {
          firstName: 'Redwan',
          lastName: 'Husein',
          email: 'redwan@xceltech.com',
          phone: '+251-911-222-333',
          password: 'password123'
        }
      ];

      localStorage.setItem(USERS_KEY, JSON.stringify(seed));
      return seed;
    }

    try {
      return JSON.parse(raw) as UserAccount[];
    } catch {
      return [];
    }
  }
}
