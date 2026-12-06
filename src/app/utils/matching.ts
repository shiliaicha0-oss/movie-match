import type { Movie } from '../models/movie.model';

export const SEUIL = 75;

export const POIDS = { films: 0.3, genres: 0.3, acteurs: 0.2, decennies: 0.2 };

export interface Profil {
  films: Set<number>;
  genres: Set<string>;
  acteurs: Set<string>;
  decennies: Set<number>;
}

export function construireProfil(films: Movie[]): Profil {
  return {
    films: new Set(films.map((f) => f.id)),
    genres: new Set(films.flatMap((f) => f.genres)),
    acteurs: new Set(films.flatMap((f) => f.actors)),
    decennies: new Set(films.filter((f) => f.year > 0).map((f) => Math.floor(f.year / 10) * 10)),
  };
}

function jaccard<T>(a: Set<T>, b: Set<T>): number {
  const union = new Set([...a, ...b]);
  if (union.size === 0) {
    return 0;
  }
  const commun = [...a].filter((x) => b.has(x)).length;
  return commun / union.size;
}

export function calculerScore(a: Profil, b: Profil): number {
  const s =
    POIDS.films * jaccard(a.films, b.films) +
    POIDS.genres * jaccard(a.genres, b.genres) +
    POIDS.acteurs * jaccard(a.acteurs, b.acteurs) +
    POIDS.decennies * jaccard(a.decennies, b.decennies);
  return Math.round(s * 100);
}
