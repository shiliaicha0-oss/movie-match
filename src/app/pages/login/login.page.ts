import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonHeader, IonInput, IonTitle, IonToolbar } from '@ionic/angular';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  imports: [FormsModule, RouterLink, IonButton, IonContent, IonHeader, IonInput, IonTitle, IonToolbar],
})
export class LoginPage {
  private authService = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  erreur = '';

  async connecter(): Promise<void> {
    this.erreur = '';
    try {
      await this.authService.login(this.email, this.password);
      await this.router.navigateByUrl('/home');
    } catch (e: unknown) {
      this.erreur = e instanceof Error ? e.message : 'Erreur inconnue';
    }
  }
}