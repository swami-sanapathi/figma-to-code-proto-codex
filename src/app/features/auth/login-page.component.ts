import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login-page',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.css'
})
export class LoginPageComponent {
  protected email = '';
  protected password = '';
  protected rememberMe = true;
  protected message = signal('');

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router
  ) {}

  protected login(): void {
    const result = this.authService.login(this.email.trim(), this.password);
    this.message.set(result.message);

    if (result.ok) {
      void this.router.navigateByUrl('/dashboard');
    }
  }
}
