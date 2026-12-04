import { Injectable, inject } from '@angular/core';
import { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from '@angular/fire/auth';
import { Firestore, doc, getDoc, setDoc } from '@angular/fire/firestore';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly auth = inject(Auth);
  private readonly fs = inject(Firestore);

  async register(d: { nom: string; prenom: string; age: number; email: string; password: string; photo: string }): Promise<void> {
    const cred = await createUserWithEmailAndPassword(this.auth, d.email, d.password);
    await setDoc(doc(this.fs, 'users', cred.user.uid), {
      nom: d.nom,
      prenom: d.prenom,
      age: d.age,
      email: d.email,
      photo: d.photo,
      role: 'user',
      active: true,
      favorites: [],
    });
  }

  async login(email: string, password: string): Promise<void> {
    const cred = await signInWithEmailAndPassword(this.auth, email, password);
    const snap = await getDoc(doc(this.fs, 'users', cred.user.uid));
    if (!snap.exists() || snap.data()['active'] === false) {
      await signOut(this.auth);
      throw new Error('Compte désactivé ou introuvable');
    }
  }

  async logout(): Promise<void> {
    await signOut(this.auth);
  }
}
