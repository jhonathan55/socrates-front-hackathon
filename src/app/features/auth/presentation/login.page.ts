import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/auth/auth.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-login-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatSnackBarModule,
  ],
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss',
})
export class LoginPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly hidePassword = signal(true);
  readonly isDemo = environment.demoMode;

  readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  togglePassword(): void {
    this.hidePassword.update((hidden) => !hidden);
  }

  enterDemo(): void {
    this.form.setValue({ email: 'demo@socrates.test', password: 'Demo123!' });
    this.authService.enterDemo().subscribe(() => {
      this.snackBar.open('Demo local iniciada.', 'Cerrar', { duration: 3000 });
      void this.router.navigate(['/light']);
    });
  }

  showError(controlName: 'email' | 'password', errorName: string): boolean {
    const control = this.form.controls[controlName];
    return Boolean(control.touched && control.hasError(errorName));
  }

  submit(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    this.loading.set(true);

    this.authService.login(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        this.snackBar.open('Sesión de Supabase iniciada.', 'Cerrar', {
          duration: 3000,
        });
        void this.router.navigate(['/light']);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('No se pudo iniciar sesión. Verifica tus credenciales y confirma el correo si acabas de registrarte.');
        this.snackBar.open('No fue posible ingresar a Supabase.', 'Cerrar', {
          duration: 4500,
        });
      },
    });
  }
}
