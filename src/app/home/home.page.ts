import { Component, inject, signal } from '@angular/core';
import type { OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonThumbnail, IonTitle, IonToolbar } from '@ionic/angular';

import { AuthService } from '../services/auth.service';
import { MovieService } from '../services/movie.service';
import { TmdbService } from '../services/tmdb.service';
import type { MovieSummary } from '../services/tmdb.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  imports: [RouterLink, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonThumbnail, IonTitle, IonToolbar],
})
export class HomePage implements OnInit {
  private readonly tmdb = inject(TmdbService);
  private readonly movieService = inject(MovieService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly movies = signal<MovieSummary[]>([]);
  readonly favoris = signal<Set<number>>(new Set());
  readonly erreur = signal('');

  ngOnInit(): void {
    void this.charger();
  }

  private async charger(): Promise<void> {
    try {
      this.movies.set(await this.tmdb.popular());
      this.favoris.set(new Set(await this.movieService.getFavoriteIds()));
    } catch (e: unknown) {
      this.erreur.set(e instanceof Error ? e.message : 'Erreur de chargement');
    }
  }

  async basculer(id: number): Promise<void> {
    try {
      if (this.favoris().has(id)) {
        await this.movieService.removeFavorite(id);
        this.favoris.update((s) => {
          const n = new Set(s);
          n.delete(id);
          return n;
        });
      } else {
        const film = await this.tmdb.details(id);
        await this.movieService.addFavorite(film);
        this.favoris.update((s) => new Set(s).add(id));
      }
    } catch (e: unknown) {
      this.erreur.set(e instanceof Error ? e.message : 'Erreur');
    }
  }

  async deconnexion(): Promise<void> {
    await this.authService.logout();
    await this.router.navigateByUrl('/login');
  }
}
