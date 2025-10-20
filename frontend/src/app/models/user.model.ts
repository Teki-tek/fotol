export interface User {
  id: string;
  email: string;
  nom: string;
  role: 'USER' | 'MODERATOR' | 'ADMIN';
  estVip: boolean;
  dateCreation: string;
  dateModification: string;
}

export interface LoginRequest {
  email: string;
  motDePasse: string;
}

export interface RegisterRequest {
  nom: string;
  prenom?: string;
  telephone?: string;
  email: string;
  motDePasse: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}