import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../services/product.service';
import { Product } from '../../../models/product.model';
import { AuthService } from '../../../services/auth.service';
import { Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';


@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="product-list-container">
      <div class="header-row">
        <h2>Liste des produits</h2>
        <button *ngIf="authService.isLoggedIn()" (click)="logout()" class="btn-logout">Déconnexion</button>
      </div>

      <div class="filters">
  <input type="text" placeholder="Rechercher..." [(ngModel)]="filters.search" (ngModelChange)="onSearch($event)" />
        <select [(ngModel)]="filters.category" (change)="applyFilters()">
          <option value="">Toutes catégories</option>
          <option *ngFor="let c of categories" [value]="c">{{ c }}</option>
        </select>
        <select [(ngModel)]="filters.status" (change)="applyFilters()">
          <option value="">Tous statuts</option>
          <option value="APPROUVE">Approuvé</option>
          <option value="EN_ATTENTE">En attente</option>
          <option value="REJETE">Rejeté</option>
        </select>
      </div>

      <div *ngIf="isLoading">Chargement...</div>
      <div *ngIf="errorMessage" class="error">{{ errorMessage }}</div>
      <div *ngIf="products.length === 0 && !isLoading">Aucun produit trouvé.</div>

      <div class="products-grid">
        <div class="product-card" *ngFor="let product of products">
          <div class="product-image">
            <img [src]="product.photos?.[0]?.url || 'assets/no-image.png'" [alt]="product.titre" loading="lazy">
          </div>
          <div class="product-info">
            <h3>{{ product.titre }}</h3>
            <p>{{ product.description }}</p>
            <p>Prix : {{ product.prix | number:'1.0-0' }} FCFA</p>
            <p>Vendeur : {{ product.utilisateur?.nom || 'Inconnu' }}</p>
            <p>Statut : {{ product.statut }}</p>
          </div>
        </div>
      </div>
  `,
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  allProducts: Product[] = [];
  isLoading = false;
  errorMessage = '';

  filters: { search?: string; category?: string; status?: string } = {};
  categories: string[] = [];
  private search$ = new Subject<string>();
  private subs: Subscription = new Subscription();

  constructor(private productService: ProductService, public authService: AuthService, private router: Router) {
    const s = this.search$.pipe(debounceTime(300)).subscribe(term => {
      this.filters.search = term;
      this.applyFilters();
    });
    this.subs.add(s);
  }

  ngOnInit(): void {
    this.isLoading = true;
    this.productService.getProducts().subscribe({
      next: (data) => {
        // Supporte différents formats de réponse
        if (Array.isArray(data)) {
          this.products = data;
        } else if (data && typeof data === 'object') {
          if (Array.isArray((data as any).produits)) {
            this.products = (data as any).produits;
          } else if ((data as any).data && Array.isArray((data as any).data)) {
            this.products = (data as any).data;
          } else {
            const possibleArrays = Object.values(data).filter(Array.isArray);
            this.products = possibleArrays.length > 0 ? possibleArrays[0] : [];
          }
        } else {
          this.products = [];
        }
        this.allProducts = this.products.slice();
        // Extraire catégories uniques
        this.categories = Array.from(new Set(this.allProducts.map(p => p.categorie).filter(Boolean))) as string[];
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = err.message;
        this.isLoading = false;
      }
    });
  }

  applyFilters() {
    const f = this.filters;
    this.products = this.allProducts.filter(p => {
      let ok = true;
      if (f.search) {
        const s = f.search.toLowerCase();
        ok = ok && (p.titre?.toLowerCase().includes(s) || p.description?.toLowerCase().includes(s));
      }
      if (f.category) {
        ok = ok && p.categorie === f.category;
      }
      if (f.status) {
        ok = ok && (p.statut === f.status || (p.statut || '').toUpperCase() === f.status);
      }
      return ok;
    });
  }

  onSearch(value: string) {
    this.search$.next(value || '');
  }

  logout() {
    this.authService.logout();
    // Naviguer vers la page de connexion
    this.router.navigate(['/auth/login']);
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
