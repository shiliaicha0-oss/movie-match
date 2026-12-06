import { Injectable, inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { Firestore, collection, doc, getDoc, getDocs, setDoc, updateDoc } from '@angular/fire/firestore';

import type { Movie } from '../models/movie.model';

export interface AppUser {
  uid: string;
  nom: string;
  prenom: string;
  email: string;
  role: string;
  active: boolean;
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly auth = inject(Auth);
  private readonly fs = inject(Firestore);

  async isAdmin(): Promise<boolean> {
    await this.auth.authStateReady();
    const user = this.auth.currentUser;
    if (!user) {
      return false;
    }
    const snap = await getDoc(doc(this.fs, 'users', user.uid));
    return snap.data()?.['role'] === 'admin';
  }

  async listUsers(): Promise<AppUser[]> {
    const snap = await getDocs(collection(this.fs, 'users'));
    return snap.docs.map((d) => ({ uid: d.id, ...(d.data() as Omit<AppUser, 'uid'>) }));
  }

  async setActive(uid: string, active: boolean): Promise<void> {
    await updateDoc(doc(this.fs, 'users', uid), { active });
  }

  async addMovie(movie: Movie): Promise<void> {
    await setDoc(doc(this.fs, 'movies', String(movie.id)), movie);
  }
}