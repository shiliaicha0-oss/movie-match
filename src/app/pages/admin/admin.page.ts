import { Component, inject, signal } from '@angular/core';
import type { OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonButton, IonContent, IonHeader, IonInput, IonItem, IonLabel, IonList, IonTitle, IonToolbar } from '@ionic/angular';

import { AdminService } from '../../services/admin.service';
import type { AppUser } from '../../services/admin.service';
import { TmdbService } from '../../services/tmdb.service';
import type { MovieSummary } from '../../services/tmdb.service';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  imports: [FormsModule, IonButton, IonContent, IonHeader, IonInput, IonItem, IonLabel, IonList, IonTitle, IonToolbar],
})
export class AdminPage implements OnInit {
  private readonly admin = inject(AdminService);
  private readonly tmdb = inject(TmdbService);

  readonly users = signal<AppUser[]>([]);
  readonly resultats = signal<MovieSummary[]>([]);
  readonly message = signal('');
  query = '';

  ngOnInit(): void {
    void this.charger();
  }

  async charger(): Promise<void> {
    this.users.set(await this.admin.listUsers());
  }

  async basculer(u: AppUser): Promise<void> {
    await this.admin.setActive(u.uid, !u.active);
    await this.charger();
  }

  async chercher(): Promise<void> {
    this.resultats.set(await this.tmdb.search(this.query));
  }

  async ajouter(id: number): Promise<void> {
    try {
      const film = await this.tmdb.details(id);
      await this.admin.addMovie(film);
      this.message.set(`${film.title} ajouté à la base`);
    } catch (e: unknown) {
      this.message.set(e instanceof Error ? e.message : 'Erreur');
    }
  }
}