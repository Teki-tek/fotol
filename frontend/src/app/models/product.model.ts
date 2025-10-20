export interface Product {
  id: string;
  titre: string;
  description: string;
  prix: number;
  categorie: string;
  etat: string;
  localisation: string;
  statut: 'EN_ATTENTE' | 'VALIDE' | 'REJETE' | 'EXPIRE';
  estVip: boolean;
  vues: number;
  dateCreation: string;
  dateExpiration?: string;
  dateModification: string;

  // Relations
  utilisateurId: string;
  utilisateur: {
    id: string;
    nom: string;
    email: string;
  };
  photos: Photo[];
  imageUrl?: string;

  // Propriétés pour compatibilité avec les anciens composants
  title?: string;
  image?: string;
  viewCount?: number;
  location?: string;
  seller?: {
    name: string;
    id: string;
  };
  price?: number;
  status?: string;
  isVip?: boolean;
}

export interface Photo {
  id: string;
  url: string;
  estPrincipale: boolean;
  dateCreation: string;
  produitId: string;
}

export interface ProductPhoto {
  id: string;
  url: string;
  nomFichier: string;
  estPrincipale: boolean;
  dateCreation: string;
}

export interface CreateProductRequest {
  titre: string;
  description: string;
  prix: number;
  categorie: string;
  etat: string;
  localisation: string;
  estVip: boolean;
  statut?: 'EN_ATTENTE' | 'VALIDE' | 'REJETE' | 'EXPIRE';
  photos: string[]; // Base64 images

  // Propriétés pour compatibilité
  title?: string;
  price?: number;
  category?: string;
  condition?: string;
  location?: string;
  isVip?: boolean;
}

export interface ProductStats {
  totalProducts: number;
  vipProducts: number;
  totalViews: number;
  pendingProducts: number;
}