import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { IonButton, IonContent, IonHeader, IonInput, IonTitle, IonToolbar } from '@ionic/angular';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  imports: [FormsModule, IonButton, IonContent, IonHeader, IonInput, IonTitle, IonToolbar],
})
export class RegisterPage {
  private authService = inject(AuthService);
  private router = inject(Router);

  nom = '';
  prenom = '';
  age: number | null = null;
  email = '';
  password = '';
  photo = '';
  erreur = '';

  async prendrePhoto(): Promise<void> {
    const img = await Camera.getPhoto({
      quality: 40,
      width: 300,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Camera,
    });
    this.photo = img.dataUrl ?? '';
  }

  async inscrire(): Promise<void> {
    this.erreur = '';
    if (!this.nom || !this.prenom || !this.age || !this.email || !this.password || !this.photo) {
      this.erreur = 'Tous les champs et la photo sont obligatoires';
      return;
    }
    try {
      await this.authService.register({
        nom: this.nom,
        prenom: this.prenom,
        age: this.age,
        email: this.email,
        password: this.password,
        photo: this.photo,
      });
      await this.router.navigateByUrl('/home');
    } catch (e: unknown) {
      this.erreur = e instanceof Error ? e.message : 'Erreur inconnue';
    }
  }
}
