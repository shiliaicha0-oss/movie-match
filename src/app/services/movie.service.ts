import { Injectable, inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { Firestore, arrayRemove, arrayUnion, doc, getDoc, setDoc, updateDoc } from '@angular/fire/firestore';

import type { Movie } from '../models/movie.model';

@Injectable({ providedIn: 'root' })
export class MovieService {
  private readonly auth = inject(Auth);
  private readonly fs = inject(Firestore);

  private async uid(): Promise<string> {
    await this.auth.authStateReady();
    const user = this.auth.currentUser;
    if (!user) {
      throw new Error('Utilisateur non connecté');
    }
    return user.uid;
  }

  async getFavoriteIds(): Promise<number[]> {
    const uid = await this.uid();
    const snap = await getDoc(doc(this.fs, 'users', uid));
    return (snap.data()?.['favorites'] as number[] | undefined) ?? [];
  }

  async getFavoriteMovies(): Promise<Movie[]> {
    const ids = await this.getFavoriteIds();
    const snaps = await Promise.all(ids.map((id) => getDoc(doc(this.fs, 'movies', String(id)))));
    return snaps.filter((s) => s.exists()).map((s) => s.data() as Movie);
  }

  async addFavorite(movie: Movie): Promise<void> {
    const uid = await this.uid();
    await setDoc(doc(this.fs, 'movies', String(movie.id)), movie);
    await updateDoc(doc(this.fs, 'users', uid), { favorites: arrayUnion(movie.id) });
  }

  async removeFavorite(id: number): Promise<void> {
    const uid = await this.uid();
    await updateDoc(doc(this.fs, 'users', uid), { favorites: arrayRemove(id) });
  }
}
