import { Component, inject, signal } from '@angular/core';
import type { OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonThumbnail, IonTitle, IonToolbar } from '@ionic/angular';

import type { Movie } from '../../models/movie.model';
import { MovieService } from '../../services/movie.service';

@Component({
  selector: 'app-favorites',
  templateUrl: './favorites.page.html',
  imports: [RouterLink, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonThumbnail, IonTitle, IonToolbar],
})
export class FavoritesPage implements OnInit {
  private movieService = inject(MovieService);

  films = signal<Movie[]>([]);

  async ngOnInit(): Promise<void> {
    this.films.set(await this.movieService.getFavoriteMovies());
  }

  async retirer(id: number): Promise<void> {
    await this.movieService.removeFavorite(id);
    this.films.update((l) => l.filter((f) => f.id !== id));
  }
}
