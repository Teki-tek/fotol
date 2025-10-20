import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  private productService = inject(ProductService);
  public authService = inject(AuthService);
  private router = inject(Router);

  goToAllProducts(): void {
    this.router.navigate(['/products']);
  }

  navigateToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  navigateToRegister(): void {
    this.router.navigate(['/auth/register']);
  }
  products: Product[] = [];
  vipProducts: Product[] = [];
  filteredProducts: Product[] = [];
  searchTerm: string = '';
  isLoading = false;
  errorMessage = '';

  stats = {
    totalProducts: 0,
    vipProducts: 0,
    totalViews: 0
  };


  ngOnInit(): void {
    this.loadProducts();
    this.loadStats();
  }

  loadProducts(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.productService.getProducts().subscribe({
      next: (products) => {
        // Handle different response formats more robustly
        let produitsArray: Product[] = [];

        if (Array.isArray(products)) {
          produitsArray = products;
        } else if (products && typeof products === 'object') {
          // Check if response has a 'produits' property
          if (Array.isArray((products as any).produits)) {
            produitsArray = (products as any).produits;
          } else if ((products as any).data && Array.isArray((products as any).data)) {
            produitsArray = (products as any).data;
          } else {
            // Try to extract products from any array property
            const possibleArrays = Object.values(products).filter(Array.isArray);
            produitsArray = possibleArrays.length > 0 ? possibleArrays[0] : [];
          }
        }

        // Ensure produitsArray is actually an array of Product objects
        this.products = produitsArray.filter((item): item is Product =>
          item && typeof item === 'object' && 'id' in item && 'titre' in item
          );
    this.vipProducts = this.products.filter((product: Product) => product.estVip);
    this.filterProducts();
    this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.message;
        this.isLoading = false;
      }
    });
  }

  loadStats(): void {
    // Only load stats if user is authenticated
    if (this.authService.isLoggedIn()) {
      // Place ici la logique de stats si besoin
    }

  }

  filterProducts(): void {
    if (!this.searchTerm || !this.searchTerm.trim()) {
      this.filteredProducts = [...this.products];
    } else {
      this.filteredProducts = this.products.filter((product: Product) => {
        const titre = product.titre ? product.titre.toLowerCase() : '';
        const localisation = product.localisation ? product.localisation.toLowerCase() : '';
        const nomUtilisateur = product.utilisateur && product.utilisateur.nom ? product.utilisateur.nom.toLowerCase() : '';
        const search = this.searchTerm.toLowerCase();
        return titre.includes(search) || localisation.includes(search) || nomUtilisateur.includes(search);
      });
    }
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm = input.value;
    this.filterProducts();
  }

  formatPrice(price: number): string {
    return price.toLocaleString('fr-FR') + '€';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short'
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'APPROUVE': return 'status-active';
      case 'EN_ATTENTE': return 'status-pending';
      case 'REJETE': return 'status-sold';
      default: return '';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'APPROUVE': return 'Disponible';
      case 'EN_ATTENTE': return 'En attente';
      case 'REJETE': return 'Rejeté';
      default: return '';
    }
  }

  getMainPhotoUrl(product: Product): string {
    return this.productService.getMainPhotoUrl(product);
  }
}