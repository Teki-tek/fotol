import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Notification } from '../../models/notification.model';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './notifications.html',
  styleUrl: './notifications.css'
})
export class NotificationsComponent implements OnInit, OnDestroy {
  notifications: Notification[] = [];
  filteredNotifications: Notification[] = [];
  loading = false;
  error = '';
  success = '';
  private subscriptions: Subscription = new Subscription();

  // Filtres
  selectedType = '';
  showOnlyUnread = false;

  notificationTypes = [
    { value: '', label: 'Tous les types' },
    { value: 'GENERALE', label: 'Général' },
    { value: 'PRODUIT_EXPIRE', label: 'Produit expiré' },
    { value: 'PRODUIT_VALIDE', label: 'Produit validé' },
    { value: 'PRODUIT_REJETE', label: 'Produit rejeté' },
    { value: 'RAPPEL', label: 'Rappel' }
  ];

  constructor() {
    // Simulation des données pour le moment
    this.loadMockNotifications();
  }

  getCountByType(type: string): number {
    if (!this.notifications) return 0;
    return this.notifications.filter(n => n.type === type).length;
  }

  ngOnInit(): void {
    this.applyFilters();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  loadMockNotifications(): void {
    this.loading = true;

    // Simulation des notifications
    setTimeout(() => {
      this.notifications = [
        {
          id: '1',
          titre: 'Produit en attente d\'expiration',
          message: 'Votre produit "iPhone 12 Pro" va expirer dans 2 jours. Pensez à le republier.',
          type: 'PRODUIT_EXPIRE',
          estLue: false,
          dateCreation: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          utilisateurId: '1'
        },
        {
          id: '2',
          titre: 'Produit validé',
          message: 'Votre produit "MacBook Pro" a été validé par un modérateur et est maintenant visible.',
          type: 'PRODUIT_VALIDE',
          estLue: true,
          dateCreation: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          utilisateurId: '1'
        },
        {
          id: '3',
          titre: 'Rappel de republication',
          message: 'N\'oubliez pas de republier vos produits pour maintenir leur visibilité.',
          type: 'RAPPEL',
          estLue: false,
          dateCreation: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          utilisateurId: '1'
        },
        {
          id: '4',
          titre: 'Nouveau message',
          message: 'Vous avez reçu un nouveau message concernant votre produit.',
          type: 'GENERALE',
          estLue: false,
          dateCreation: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          utilisateurId: '1'
        }
      ];
      this.loading = false;
      this.applyFilters();
    }, 1000);
  }

  applyFilters(): void {
    let filtered = [...this.notifications];

    // Filtre par type
    if (this.selectedType) {
      filtered = filtered.filter(n => n.type === this.selectedType);
    }

    // Filtre par statut de lecture
    if (this.showOnlyUnread) {
      filtered = filtered.filter(n => !n.estLue);
    }

    // Trier par date (plus récent en premier)
    filtered.sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime());

    this.filteredNotifications = filtered;
  }

  markAsRead(notification: Notification): void {
    notification.estLue = true;
    this.applyFilters();
  }

  markAllAsRead(): void {
    this.notifications.forEach(n => n.estLue = true);
    this.applyFilters();
    this.success = 'Toutes les notifications ont été marquées comme lues';
    setTimeout(() => this.success = '', 3000);
  }

  deleteNotification(notification: Notification): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette notification ?')) {
      this.notifications = this.notifications.filter(n => n.id !== notification.id);
      this.applyFilters();
    }
  }

  onTypeFilterChange(): void {
    this.applyFilters();
  }

  onUnreadFilterChange(): void {
    this.applyFilters();
  }

  getUnreadCount(): number {
    return this.notifications.filter(n => !n.estLue).length;
  }

  getNotificationIcon(type: string): string {
    switch (type) {
      case 'PRODUIT_EXPIRE': return '⏰';
      case 'PRODUIT_VALIDE': return '✅';
      case 'PRODUIT_REJETE': return '❌';
      case 'RAPPEL': return '🔔';
      default: return '📢';
    }
  }

  getNotificationClass(type: string): string {
    switch (type) {
      case 'PRODUIT_EXPIRE': return 'notification-expiry';
      case 'PRODUIT_VALIDE': return 'notification-success';
      case 'PRODUIT_REJETE': return 'notification-error';
      case 'RAPPEL': return 'notification-warning';
      default: return 'notification-info';
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) {
      return 'Il y a quelques minutes';
    } else if (diffInHours < 24) {
      return `Il y a ${diffInHours}h`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `Il y a ${diffInDays}j`;
    }
  }

  getRelativeTime(dateString: string): string {
    return this.formatDate(dateString);
  }
}