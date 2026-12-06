import { Component, inject, signal } from '@angular/core';
import type { OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonAvatar, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonTitle, IonToolbar } from '@ionic/angular';

import { MatchingService } from '../../services/matching.service';
import type { MatchResult } from '../../services/matching.service';
import { SEUIL } from '../../utils/matching';

@Component({
  selector: 'app-matches',
  templateUrl: './matches.page.html',
  imports: [RouterLink, IonAvatar, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonTitle, IonToolbar],
})
export class MatchesPage implements OnInit {
  private readonly matching = inject(MatchingService);

  readonly seuil = SEUIL;
  readonly matchs = signal<MatchResult[]>([]);
  readonly chargement = signal(true);
  readonly erreur = signal('');

  ngOnInit(): void {
    void this.charger();
  }

  private async charger(): Promise<void> {
    try {
      this.matchs.set(await this.matching.trouverMatchs());
    } catch (e: unknown) {
      this.erreur.set(e instanceof Error ? e.message : 'Erreur');
    } finally {
      this.chargement.set(false);
    }
  }
}
