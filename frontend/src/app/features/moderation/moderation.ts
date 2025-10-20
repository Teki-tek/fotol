import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ProductService } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-moderation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './moderation.html',
  styleUrl: './moderation.css'
})
export class ModerationComponent implements OnInit, OnDestroy {
  pendingProducts: Product[] = [];
  selectedProduct: Product | null = null;
  loading = false;
  error = '';
  success = '';
  private subscriptions: Subscription = new Subscription();

  // Filtres
  searchTerm = '';
  selectedCategory = '';
  categories: string[] = [
    'Téléphone',
    'Ordinateur',
    'Vêtement',
    'Maison',
    'Sport',
    'Livre',
    'Autre'
  ];

  constructor(
    private productService: ProductService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadPendingProducts();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  loadPendingProducts(): void {
    this.loading = true;
    this.error = '';

    this.subscriptions.add(
      this.productService.getProducts({
        search: this.searchTerm || undefined,
        category: this.selectedCategory || undefined
      }).subscribe({
        next: (products) => {
          // Filtrer seulement les produits en attente de validation
          this.pendingProducts = products.filter(p => p.statut === 'EN_ATTENTE');
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Erreur lors du chargement des produits en attente';
          this.loading = false;
          console.error('Erreur:', error);
        }
      })
    );
  }

  viewProductDetails(product: Product): void {
    this.selectedProduct = product;
  }

  closeProductDetails(): void {
    this.selectedProduct = null;
  }

  approveProduct(productId: string): void {
    if (!confirm('Êtes-vous sûr de vouloir approuver ce produit ?')) {
      return;
    }

    this.loading = true;
    this.subscriptions.add(
      this.productService.updateProduct(productId, { statut: 'VALIDE' }).subscribe({
        next: (updatedProduct) => {
          this.success = 'Produit approuvé avec succès';
          this.loadPendingProducts(); // Recharger la liste
          this.closeProductDetails();
          setTimeout(() => this.success = '', 3000);
        },
        error: (error) => {
          this.error = 'Erreur lors de l\'approbation du produit';
          console.error('Erreur:', error);
        }
      })
    );
    this.loading = false;
  }

  rejectProduct(productId: string, reason?: string): void {
    const rejectionReason = reason || prompt('Raison du rejet (optionnel):');
    if (rejectionReason === null) return; // Annulé

    if (!confirm('Êtes-vous sûr de vouloir rejeter ce produit ?')) {
      return;
    }

    this.loading = true;
    this.subscriptions.add(
      this.productService.updateProduct(productId, { statut: 'REJETE' }).subscribe({
        next: (updatedProduct) => {
          this.success = 'Produit rejeté avec succès';
          this.loadPendingProducts(); // Recharger la liste
          this.closeProductDetails();
          setTimeout(() => this.success = '', 3000);
        },
        error: (error) => {
          this.error = 'Erreur lors du rejet du produit';
          console.error('Erreur:', error);
        }
      })
    );
    this.loading = false;
  }

  onSearchChange(): void {
    this.loadPendingProducts();
  }

  onCategoryChange(): void {
    this.loadPendingProducts();
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'EN_ATTENTE': return 'status-pending';
      case 'VALIDE': return 'status-approved';
      case 'REJETE': return 'status-rejected';
      case 'EXPIRE': return 'status-expired';
      default: return '';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'EN_ATTENTE': return 'En attente';
      case 'VALIDE': return 'Approuvé';
      case 'REJETE': return 'Rejeté';
      case 'EXPIRE': return 'Expiré';
      default: return status;
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  isAdminOrModerator(): boolean {
    return this.authService.isAdmin();
  }
}