import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { Product, CreateProductRequest, ProductStats, Photo } from '../models/product.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly API_URL = environment.apiUrl;

  /**
   * Retourne l'URL de la photo principale ou une image par défaut
   */
  getMainPhotoUrl(product: Product): string {
    if (product.photos && product.photos.length > 0) {
      const mainPhoto = product.photos.find(photo => photo.estPrincipale);
      if (mainPhoto?.url) {
        // S'assurer que l'URL est complète
        if (mainPhoto.url.startsWith('http://') || mainPhoto.url.startsWith('https://')) {
          return mainPhoto.url;
        } else {
          // Construire l'URL complète avec le serveur backend
          return `${this.API_URL}${mainPhoto.url}`;
        }
      }
      // Si pas de photo principale, utiliser la première photo disponible
      if (product.photos[0]?.url) {
        const firstPhotoUrl = product.photos[0].url;
        if (firstPhotoUrl.startsWith('http://') || firstPhotoUrl.startsWith('https://')) {
          return firstPhotoUrl;
        } else {
          return `${this.API_URL}${firstPhotoUrl}`;
        }
      }
    }
    return 'https://via.placeholder.com/300x300?text=Pas+de+photo';
  }
  private productsSubject = new BehaviorSubject<Product[]>([]);
  public products$ = this.productsSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Récupérer tous les produits approuvés
   */
  getProducts(filters?: {
    search?: string;
    category?: string;
    location?: string;
    minPrice?: number;
    maxPrice?: number;
  }): Observable<Product[]> {
    let params = new HttpParams();

    if (filters) {
      if (filters.search) params = params.set('recherche', filters.search);
      if (filters.category) params = params.set('categorie', filters.category);
      if (filters.location) params = params.set('location', filters.location);
      if (filters.minPrice) params = params.set('minPrice', filters.minPrice.toString());
      if (filters.maxPrice) params = params.set('maxPrice', filters.maxPrice.toString());
    }

    // Utilise la route publique pour les produits visibles par tous
    return this.http.get<Product[]>(`${this.API_URL}/produits/publics`, { params })
      .pipe(
        tap(products => {
          this.productsSubject.next(products);
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Récupérer les produits VIP
   */
  getVipProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.API_URL}/produits/vip`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Récupérer un produit par son ID
   */
  getProduct(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.API_URL}/produits/${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Récupérer les produits d'un utilisateur
   */
  getUserProducts(userId: string): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.API_URL}/utilisateurs/${userId}/produits`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Créer un nouveau produit
   */
  createProduct(productData: CreateProductRequest): Observable<Product> {
    return this.http.post<Product>(`${this.API_URL}/produits`, productData)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Mettre à jour un produit
   */
  updateProduct(id: string, productData: Partial<CreateProductRequest>): Observable<Product> {
    return this.http.put<Product>(`${this.API_URL}/produits/${id}`, productData)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Supprimer un produit
   */
  deleteProduct(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/produits/${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Incrémenter le compteur de vues
   */
  incrementViews(id: string): Observable<void> {
    return this.http.post<void>(`${this.API_URL}/produits/${id}/view`, {})
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Récupérer les statistiques des produits
   */
  getProductStats(): Observable<ProductStats> {
    // Utilise la route correcte pour les statistiques
    return this.http.get<ProductStats>(`${this.API_URL}/produits/statistiques`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Récupérer les statistiques d'un utilisateur
   */
  getUserStats(userId: string): Observable<{
    activeProducts: number;
    pendingProducts: number;
    totalViews: number;
    approvalRate: number;
  }> {
    return this.http.get<{
      activeProducts: number;
      pendingProducts: number;
      totalViews: number;
      approvalRate: number;
    }>(`${this.API_URL}/utilisateurs/${userId}/stats`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Upload d'une photo pour un produit
   */
  uploadPhoto(productId: string, photoData: string): Observable<Photo> {
    const payload = {
      photo: photoData,
      produitId: productId
    };

    return this.http.post<Photo>(`${this.API_URL}/photos`, payload)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Supprimer une photo
   */
  deletePhoto(photoId: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/photos/${photoId}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Mettre à jour la photo principale
   */
  setMainPhoto(productId: string, photoId: string): Observable<void> {
    return this.http.put<void>(`${this.API_URL}/produits/${productId}/photos/${photoId}/main`, {})
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Recherche de produits
   */
  searchProducts(query: string): Observable<Product[]> {
    const params = new HttpParams().set('search', query);
    return this.http.get<Product[]>(`${this.API_URL}/produits`, { params })
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Gestion des erreurs HTTP
   */
  private handleError = (error: HttpErrorResponse) => {
    let errorMessage = 'Une erreur inattendue s\'est produite';

    if (error.error instanceof ErrorEvent) {
      // Erreur côté client
      errorMessage = `Erreur: ${error.error.message}`;
    } else {
      // Erreur côté serveur
      switch (error.status) {
        case 400:
          errorMessage = error.error.message || 'Données invalides';
          break;
        case 401:
          errorMessage = 'Non autorisé';
          break;
        case 403:
          errorMessage = 'Accès refusé';
          break;
        case 404:
          errorMessage = 'Produit non trouvé';
          break;
        case 413:
          errorMessage = 'Image trop volumineuse';
          break;
        case 422:
          errorMessage = 'Données de produit invalides';
          break;
        case 500:
          errorMessage = 'Erreur interne du serveur';
          break;
        default:
          errorMessage = `Code d'erreur: ${error.status}`;
      }
    }

    return throwError(() => new Error(errorMessage));
  };
}