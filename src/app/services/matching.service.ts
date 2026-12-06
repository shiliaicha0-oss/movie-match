import { Injectable, inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { Firestore, collection, getDocs } from '@angular/fire/firestore';

import type { Movie } from '../models/movie.model';
import { SEUIL, calculerScore, construireProfil } from '../utils/matching';

export interface MatchResult {
  uid: string;
  nom: string;
  prenom: string;
  photo: string;
  score: number;
}

interface UserDoc {
  uid: string;
  nom: string;
  prenom: string;
  photo: string;
  favorites?: number[];
  active?: boolean;
}

@Injectable({ providedIn: 'root' })
export class MatchingService {
  private readonly auth = inject(Auth);
  private readonly fs = inject(Firestore);

  async trouverMatchs(): Promise<MatchResult[]> {
    await this.auth.authStateReady();
    const moi = this.auth.currentUser;
    if (!moi) {
      throw new Error('Utilisateur non connecté');
    }

    const [usersSnap, moviesSnap] = await Promise.all([
      getDocs(collection(this.fs, 'users')),
      getDocs(collection(this.fs, 'movies')),
    ]);

    const films = new Map<number, Movie>();
    moviesSnap.docs.forEach((d) => {
      const m = d.data() as Movie;
      films.set(m.id, m);
    });

    const profilDe = (ids: number[] = []): ReturnType<typeof construireProfil> =>
      construireProfil(ids.map((id) => films.get(id)).filter((m): m is Movie => !!m));

    const users: UserDoc[] = usersSnap.docs.map((d) => ({ uid: d.id, ...(d.data() as Omit<UserDoc, 'uid'>) }));
    const monProfil = profilDe(users.find((u) => u.uid === moi.uid)?.favorites);

    return users
      .filter((u) => u.uid !== moi.uid && u.active !== false)
      .map((u) => ({
        uid: u.uid,
        nom: u.nom,
        prenom: u.prenom,
        photo: u.photo,
        score: calculerScore(monProfil, profilDe(u.favorites)),
      }))
      .filter((r) => r.score >= SEUIL)
      .sort((a, b) => b.score - a.score);
  }
}
