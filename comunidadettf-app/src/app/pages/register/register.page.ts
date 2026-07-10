import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonText,
  IonSpinner,
  IonButtons,
  IonBackButton,
  ToastController,
} from '@ionic/angular/standalone';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonText,
    IonSpinner,
    IonButtons,
    IonBackButton,
  ],
})
export class RegisterPage {
  loading = false;
  errorMessage: string | null = null;

  form = this.fb.group({
    nome: ['', [Validators.required]],
    login: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private toastCtrl: ToastController,
  ) {}

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = null;

    const { nome, login, password } = this.form.getRawValue();

    this.authService.register({ nome: nome!, login: login!, password: password! }).subscribe({
      next: async () => {
        this.loading = false;
        const toast = await this.toastCtrl.create({
          message: `Bem-vindo(a), ${nome}!`,
          duration: 2000,
          color: 'success',
          position: 'top',
        });
        toast.present();
        this.router.navigateByUrl('/saves', { replaceUrl: true });
      },
      error: async (err) => {
        this.loading = false;
        this.errorMessage = err?.status === 409
          ? 'Esse login já está em uso.'
          : 'Não foi possível criar a conta. Tente novamente.';
        const toast = await this.toastCtrl.create({
          message: this.errorMessage,
          duration: 2500,
          color: 'danger',
          position: 'top',
        });
        toast.present();
      },
    });
  }
}
