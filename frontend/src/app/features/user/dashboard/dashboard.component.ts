import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { ProductService } from '../../../services/product.service';
import { User } from '../../../models/user.model';
import { Product } from '../../../models/product.model';

interface DashboardStats {
  activeAds: number;
  pendingAds: number;
  totalViews: number;
  approvalRate: number;
}

interface Notification {
  id: string;
  message: string;
  date: string;
  type: 'warning' | 'success' | 'danger';
}

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // User data
  userName = '';
  currentUser: User | null = null;

  // Statistics
  stats: DashboardStats = {
    activeAds: 0,
    pendingAds: 0,
    totalViews: 0,
    approvalRate: 0
  };

  // Notifications
  notifications: Notification[] = [
    {
      id: '1',
      message: 'Votre annonce "iPhone 12 Pro Max" sera supprimée dans 2 jours',
      date: '12/01/2024',
      type: 'warning'
    },
    {
      id: '2',
      message: 'Votre annonce "MacBook Air M1" a été approuvée',
      date: '11/01/2024',
      type: 'success'
    }
  ];

  // Products and tabs
  products: Product[] = [];
  activeTab: 'actives' | 'pending' | 'expired' = 'actives';

  // Loading states
  isLoadingStats = false;
  isLoadingProducts = false;

  constructor(
    private authService: AuthService,
    private productService: ProductService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserData();
    this.loadDashboardData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadUserData(): void {
    this.currentUser = this.authService.getCurrentUser();

    if (this.currentUser) {
      this.userName = this.currentUser.nom;
    }
  }

  private loadDashboardData(): void {
    if (!this.currentUser?.id) return;

    this.loadUserStats();
    this.loadUserProducts();
  }

  private loadUserStats(): void {
    this.isLoadingStats = true;

    this.productService.getUserStats(this.currentUser!.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (stats) => {
          this.stats = {
            activeAds: stats.activeProducts,
            pendingAds: stats.pendingProducts,
            totalViews: stats.totalViews,
            approvalRate: Math.round(stats.approvalRate)
          };
          this.isLoadingStats = false;
        },
        error: (error) => {
          console.error('Erreur lors du chargement des statistiques:', error);
          this.isLoadingStats = false;
        }
      });
  }

  private loadUserProducts(): void {
    this.isLoadingProducts = true;

    this.productService.getUserProducts(this.currentUser!.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (products) => {
          this.products = products;
          this.isLoadingProducts = false;
        },
        error: (error) => {
          console.error('Erreur lors du chargement des produits:', error);
          this.isLoadingProducts = false;
        }
      });
  }

  // Navigation methods
  navigateToPublish(): void {
    this.router.navigate(['/product/publish']);
  }

  // Tab management
  setActiveTab(tab: 'actives' | 'pending' | 'expired'): void {
    this.activeTab = tab;
  }

  getTabCount(tab: 'actives' | 'pending' | 'expired'): number {
    return this.products.filter(product => this.getProductStatus(product) === tab).length;
  }

  getCurrentTabProducts(): Product[] {
    return this.products.filter(product => this.getProductStatus(product) === this.activeTab);
  }

  getProductStatus(product: Product): 'actives' | 'pending' | 'expired' {
    // This logic should match your backend product status logic
    if (product.statut === 'VALIDE') {
      return 'actives';
    } else if (product.statut === 'EN_ATTENTE') {
      return 'pending';
    } else {
      return 'expired';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'VALIDE':
        return 'Actif';
      case 'EN_ATTENTE':
        return 'En attente';
      case 'REJETE':
        return 'Rejeté';
      case 'EXPIRE':
        return 'Expiré';
      default:
        return status;
    }
  }

  // Product actions
  editProduct(product: Product): void {
    this.router.navigate(['/product/edit', product.id]);
  }

  deleteProduct(product: Product): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette annonce ?')) {
      this.productService.deleteProduct(product.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.products = this.products.filter(p => p.id !== product.id);
            this.loadUserStats(); // Refresh stats after deletion
          },
          error: (error) => {
            console.error('Erreur lors de la suppression:', error);
            alert('Erreur lors de la suppression du produit');
          }
        });
    }
  }

  // Utility methods for template
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('fr-FR').format(price);
  }
}
