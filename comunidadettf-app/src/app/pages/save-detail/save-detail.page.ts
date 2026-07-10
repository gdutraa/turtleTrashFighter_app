import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonButton,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  IonNote,
  IonSpinner,
  IonBadge,
  IonFooter,
  AlertController,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { trashOutline } from 'ionicons/icons';

import { GameSaveService } from '../../services/game-save.service';
import { GameSaveResponse } from '../../models/game-save.model';

@Component({
  selector: 'app-save-detail',
  standalone: true,
  templateUrl: './save-detail.page.html',
  styleUrls: ['./save-detail.page.scss'],
  imports: [
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonSpinner,
    IonBadge,
    IonFooter,
  ],
})
export class SaveDetailPage implements OnInit {
  save: GameSaveResponse | null = null;
  loading = true;
  deleting = false;
  errorMessage: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private gameSaveService: GameSaveService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
  ) {
    addIcons({ trashOutline });
  }

  ngOnInit(): void {
    const slotIndex = Number(this.route.snapshot.paramMap.get('slotIndex'));
    this.gameSaveService.getOne(slotIndex).subscribe({
      next: (save) => {
        this.save = save;
        this.loading = false;
      },
      error: async (err) => {
        this.loading = false;

        if (err?.status === 404) {
          // Save já não existe mais (ex.: excluído em outra aba/sessão) —
          // volta pra lista em vez de deixar o usuário numa tela travada.
          const toast = await this.toastCtrl.create({
            message: 'Esse save não existe mais.',
            duration: 2000,
            color: 'medium',
          });
          toast.present();
          this.router.navigateByUrl('/saves', { replaceUrl: true });
          return;
        }

        this.errorMessage = 'Não foi possível carregar este save.';
      },
    });
  }

  /** Converte o JSON de itens coletados em uma lista legível, com fallback seguro. */
  parseJsonList(json: string | null | undefined): string[] {
    if (!json) return [];
    try {
      const parsed = JSON.parse(json);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  async confirmDelete(): Promise<void> {
    if (!this.save) return;

    const alert = await this.alertCtrl.create({
      header: 'Excluir save',
      message: `Deseja realmente excluir "${this.save.slotName}"? Essa ação não pode ser desfeita.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Excluir',
          role: 'destructive',
          handler: () => this.deleteSave(),
        },
      ],
    });
    await alert.present();
  }

  private deleteSave(): void {
    if (!this.save) return;

    this.deleting = true;
    this.gameSaveService.delete(this.save.slotIndex).subscribe({
      next: async () => {
        this.deleting = false;
        const toast = await this.toastCtrl.create({
          message: 'Save excluído.',
          duration: 1800,
          color: 'medium',
        });
        toast.present();
        this.router.navigateByUrl('/saves', { replaceUrl: true });
      },
      error: async () => {
        this.deleting = false;
        const toast = await this.toastCtrl.create({
          message: 'Não foi possível excluir o save.',
          duration: 2000,
          color: 'danger',
        });
        toast.present();
      },
    });
  }
}