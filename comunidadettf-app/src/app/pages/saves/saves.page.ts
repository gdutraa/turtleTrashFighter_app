import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonButton,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  IonProgressBar,
  IonBadge,
  IonSkeletonText,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonFooter,
  AlertController,
  ToastController,
  RefresherCustomEvent,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { logOutOutline, trashOutline, saveOutline, personCircleOutline } from 'ionicons/icons';

import { GameSaveService } from '../../services/game-save.service';
import { AuthService } from '../../services/auth.service';
import { GameSaveResponse } from '../../models/game-save.model';

@Component({
  selector: 'app-saves',
  standalone: true,
  templateUrl: './saves.page.html',
  styleUrls: ['./saves.page.scss'],
  imports: [
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    IonRefresher,
    IonRefresherContent,
    IonProgressBar,
    IonBadge,
    IonSkeletonText,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonFooter,
  ],
})
export class SavesPage implements OnInit {
  saves: GameSaveResponse[] = [];
  loading = true;
  errorMessage: string | null = null;

  constructor(
    private gameSaveService: GameSaveService,
    private authService: AuthService,
    private router: Router,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
  ) {
    addIcons({ logOutOutline, trashOutline, saveOutline, personCircleOutline });
  }

  get userName(): string {
    return this.authService.currentUser()?.nome ?? '';
  }

  ngOnInit(): void {
    this.fetchSaves();
  }

  fetchSaves(event?: RefresherCustomEvent): void {
    this.loading = !event;
    this.errorMessage = null;

    this.gameSaveService.getAll().subscribe({
      next: (saves) => {
        // Ordena pelos slots para uma listagem previsível.
        this.saves = [...saves].sort((a, b) => a.slotIndex - b.slotIndex);
        this.loading = false;
        event?.target.complete();
      },
      error: () => {
        this.errorMessage = 'Não foi possível carregar seus saves.';
        this.loading = false;
        event?.target.complete();
      },
    });
  }

  openSave(save: GameSaveResponse): void {
    this.router.navigate(['/saves', save.slotIndex]);
  }

  async confirmDelete(save: GameSaveResponse, slidingItem: IonItemSliding): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Excluir save',
      message: `Deseja realmente excluir "${save.slotName}"? Essa ação não pode ser desfeita.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Excluir',
          role: 'destructive',
          handler: () => this.deleteSave(save),
        },
      ],
    });
    await alert.present();
    await slidingItem.close();
  }

  private deleteSave(save: GameSaveResponse): void {
    this.gameSaveService.delete(save.slotIndex).subscribe({
      next: async () => {
        this.saves = this.saves.filter((s) => s.slotIndex !== save.slotIndex);
        const toast = await this.toastCtrl.create({
          message: 'Save excluído.',
          duration: 1800,
          color: 'medium',
        });
        toast.present();
      },
      error: async () => {
        const toast = await this.toastCtrl.create({
          message: 'Não foi possível excluir o save.',
          duration: 2000,
          color: 'danger',
        });
        toast.present();
      },
    });
  }

  async logout(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Sair',
      message: 'Deseja realmente sair da sua conta?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Sair',
          role: 'destructive',
          handler: async () => {
            await this.authService.logout();
            this.router.navigateByUrl('/login', { replaceUrl: true });
          },
        },
      ],
    });
    await alert.present();
  }
}