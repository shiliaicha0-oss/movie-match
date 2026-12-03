import { Injectable, inject } from '@angular/core';
import { Auth, createUserWithEmailAndPassword } from '@angular/fire/auth';
import { Firestore, doc, setDoc } from '@angular/fire/firestore';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  private fs = inject(Firestore);

async register(d: { nom: string; prenom: string; age: number; email: string; password: string; photo: string }): Promise<void> {    const cred = await createUserWithEmailAndPassword(this.auth, d.email, d.password);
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
}
