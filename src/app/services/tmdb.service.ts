import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { secrets } from '../../environments/secrets';
import type { Movie } from '../models/movie.model';

const BASE = 'https://api.themoviedb.org/3';
const IMG = 'https://image.tmdb.org/t/p/w300';

export interface MovieSummary {
  id: number;
  title: string;
  poster: string;
}

@Injectable({ providedIn: 'root' })
export class TmdbService {
  private readonly http = inject(HttpClient);

  async popular(page = 1): Promise<MovieSummary[]> {
    const url = `${BASE}/movie/popular?api_key=${secrets.tmdbKey}&language=fr-FR&page=${page}`;
    const res = await firstValueFrom(this.http.get<{ results: any[] }>(url));
    return res.results.map((m) => ({
      id: m.id,
      title: m.title,
      poster: m.poster_path ? IMG + m.poster_path : '',
    }));
  }
   async search(query: string): Promise<MovieSummary[]> {
    const url = `${BASE}/search/movie?api_key=${secrets.tmdbKey}&language=fr-FR&query=${encodeURIComponent(query)}`;
    const res = await firstValueFrom(this.http.get<{ results: any[] }>(url));
    return res.results.slice(0, 10).map((m) => ({
      id: m.id,
      title: m.title,
      poster: m.poster_path ? IMG + m.poster_path : '',
    }));
  }
  async details(id: number): Promise<Movie> {
    const url = `${BASE}/movie/${id}?api_key=${secrets.tmdbKey}&language=fr-FR&append_to_response=credits`;
    const m: any = await firstValueFrom(this.http.get(url));
    return {
      id: m.id,
      title: m.title,
      year: m.release_date ? Number(m.release_date.slice(0, 4)) : 0,
      genres: m.genres.map((g: { name: string }) => g.name),
      actors: m.credits.cast.slice(0, 5).map((a: { name: string }) => a.name),
      poster: m.poster_path ? IMG + m.poster_path : '',
      overview: m.overview ?? '',
    };
  }
}
