import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface UserStats {
  activeProducts: number;
  pendingProducts: number;
  totalViews: number;
  approvalRate: number;
}

interface Notification {
  id: string;
  message: string;
  type: 'warning' | 'info' | 'success';
  date: string;
  read: boolean;
}

interface UserProduct {
  id: string;
  title: string;
  status: 'active' | 'pending' | 'expired';
  views: number;
  isVip: boolean;
  expiresIn: number;
  price: number;
  image: string;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  user: any = {};
  stats: UserStats = {
    activeProducts: 1,
    pendingProducts: 1,
    totalViews: 501,
    approvalRate: 95
  };

  notifications: Notification[] = [
    {
      id: '1',
      message: 'Votre annonce "iPhone 12 Pro Max" sera supprimée dans 2 jours',
      type: 'warning',
      date: '2024-01-12',
      read: false
    },
    {
      id: '2',
      message: 'Votre annonce "MacBook Air M1" a été approuvée',
      type: 'success',
      date: '2024-01-11',
      read: false
    }
  ];

  products: UserProduct[] = [
    {
      id: '1',
      title: 'iPhone 12 Pro Max',
      status: 'active',
      views: 245,
      isVip: true,
      expiresIn: -633,
      price: 800,
      image: 'https://via.placeholder.com/300x300?text=iPhone+12+Pro+Max'
    },
    {
      id: '2',
      title: 'MacBook Air M1',
      status: 'pending',
      views: 156,
      isVip: false,
      expiresIn: 0,
      price: 900,
      image: 'https://via.placeholder.com/300x300?text=MacBook+Air+M1'
    },
    {
      id: '3',
      title: 'AirPods Pro',
      status: 'expired',
      views: 180,
      isVip: false,
      expiresIn: 0,
      price: 180,
      image: 'https://via.placeholder.com/300x300?text=AirPods+Pro'
    }
  ];

  ngOnInit(): void {
    // Récupérer les données utilisateur du localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      this.user = JSON.parse(userData);
    }
  }

  formatPrice(price: number): string {
    return price.toLocaleString('fr-FR') + '€';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'active': return 'status-active';
      case 'pending': return 'status-pending';
      case 'expired': return 'status-expired';
      default: return '';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'active': return 'Actif';
      case 'pending': return 'En attente';
      case 'expired': return 'Expiré';
      default: return '';
    }
  }

  getNotificationIcon(type: string): string {
    switch (type) {
      case 'warning': return '⚠️';
      case 'success': return '✅';
      case 'info': return 'ℹ️';
      default: return '📢';
    }
  }

  markNotificationAsRead(notificationId: string): void {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
    }
  }

  navigateToPublish(): void {
    // Navigation vers la page de publication
  }

  navigateToProduct(productId: string): void {
    // Navigation vers les détails du produit
  }

  getActiveCount(products: UserProduct[]): number {
    return products?.filter(p => p.status === 'active').length ?? 0;
  }
  getPendingCount(products: UserProduct[]): number {
    return products?.filter(p => p.status === 'pending').length ?? 0;
  }
  getExpiredCount(products: UserProduct[]): number {
    return products?.filter(p => p.status === 'expired').length ?? 0;
  }
}