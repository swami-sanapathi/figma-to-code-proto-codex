import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register-page',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register-page.component.html',
  styleUrl: './register-page.component.css'
})
export class RegisterPageComponent {
  protected firstName = '';
  protected lastName = '';
  protected email = '';
  protected phone = '';
  protected password = '';
  protected confirmPassword = '';
  protected receiveNewsletter = false;
  protected acceptedTerms = false;
  protected message = signal('');

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router
  ) {}

  protected register(): void {
    if (this.password !== this.confirmPassword) {
      this.message.set('Passwords do not match.');
      return;
    }

    if (!this.acceptedTerms) {
      this.message.set('You must accept the terms to continue.');
      return;
    }

    const result = this.authService.register({
      firstName: this.firstName.trim(),
      lastName: this.lastName.trim(),
      email: this.email.trim().toLowerCase(),
      phone: this.phone.trim(),
      password: this.password
    });

    this.message.set(result.message);

    if (result.ok) {
      const loginResult = this.authService.login(this.email, this.password);
      if (loginResult.ok) {
        void this.router.navigateByUrl('/dashboard');
      }
    }
  }
}
