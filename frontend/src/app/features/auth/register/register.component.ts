import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { RegisterRequest } from '../../../models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  registerData: RegisterRequest = {
    nom: '',
    prenom: '',
    telephone: '',
    email: '',
    motDePasse: ''
  };

  isLoading = false;
  errorMessage = '';


  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  onSubmit(): void {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const registerPayload = {
      nom: this.registerData.nom,
      prenom: this.registerData.prenom || '',
      telephone: this.registerData.telephone || '',
      email: this.registerData.email,
      motDePasse: this.registerData.motDePasse
    };
    this.authService.register(registerPayload).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.router.navigate(['/']);
      },
      error: (error) => {
        this.isLoading = false;
        // Affichage détaillé des erreurs de validation backend
        if (error.error && error.error.erreurs && Array.isArray(error.error.erreurs)) {
          this.errorMessage = error.error.erreurs.map((e: any) => e.msg).join(' | ');
        } else {
          this.errorMessage = error.message || 'Erreur inconnue';
        }
      }
    });
  }

  validateForm(): boolean {
    // Validation côté client avant envoi au serveur
    if (!this.registerData.nom || this.registerData.nom.length < 2 || this.registerData.nom.length > 50) {
      this.errorMessage = 'Le nom doit contenir entre 2 et 50 caractères';
      return false;
    }
    if (!this.registerData.prenom || this.registerData.prenom.length < 2 || this.registerData.prenom.length > 50) {
      this.errorMessage = 'Le prénom doit contenir entre 2 et 50 caractères';
      return false;
    }
    if (!this.registerData.telephone || this.registerData.telephone.length < 9) {
      this.errorMessage = 'Veuillez saisir un numéro de téléphone valide';
      return false;
    }
    if (!this.registerData.email || !this.registerData.email.includes('@')) {
      this.errorMessage = 'Veuillez saisir une adresse email valide';
      return false;
    }
    if (!this.registerData.motDePasse || this.registerData.motDePasse.length < 6) {
      this.errorMessage = 'Le mot de passe doit contenir au moins 6 caractères';
      return false;
    }
    // Check password complexity (must have uppercase, lowercase, and number)
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
    if (!passwordRegex.test(this.registerData.motDePasse)) {
      this.errorMessage = 'Le mot de passe doit contenir au moins une minuscule, une majuscule et un chiffre';
      return false;
    }
    // ...existing code...
    return true;
  }

  navigateToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}