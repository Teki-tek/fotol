import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService } from '../../../services/product.service';
import { AuthService } from '../../../services/auth.service';
import { CreateProductRequest } from '../../../models/product.model';

@Component({
  selector: 'app-publish-product',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './publish-product.component.html',
  styleUrls: ['./publish-product.component.css']
})
export class PublishProductComponent {
  productForm: CreateProductRequest = {
    titre: '',
    description: '',
    prix: 0,
    categorie: '',
    etat: '',
    localisation: '',
    estVip: false,
    photos: []
  };

  photos: string[] = [];
  isSubmitting = false;
  currentStep = 1;
  showCamera = false;
  stream: MediaStream | null = null;
  errorMessage = '';

  categories = [
    'Informatique',
    'Électronique',
    'Mode',
    'Maison & Jardin',
    'Sport & Loisirs',
    'Véhicules',
    'Livres & Médias',
    'Autres'
  ];

  conditions = [
    'Neuf',
    'Comme neuf',
    'Très bon état',
    'Bon état',
    'État correct',
    'À réparer'
  ];

  constructor(
    private router: Router,
    private productService: ProductService,
    private authService: AuthService
  ) {}

  videoElement: HTMLVideoElement | null = null;

  async startCamera(): Promise<void> {
    try {
      this.showCamera = true;
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      setTimeout(() => {
        this.attachVideoStream();
      }, 100);
    } catch (error) {
      console.error('Erreur lors de l\'accès à la caméra:', error);
      alert('Impossible d\'accéder à la caméra. Veuillez vérifier les permissions.');
    }
  }

  attachVideoStream(): void {
    const video = document.getElementById('camera-video') as HTMLVideoElement;
    if (video && this.stream) {
      video.srcObject = this.stream;
      video.play();
      this.videoElement = video;
    }
  }

  capturePhoto(): void {
    if (!this.videoElement) return;
    const canvas = document.createElement('canvas');
    canvas.width = 300;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(this.videoElement, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/png');
      this.photos.push(dataUrl);
    }
    this.stopCamera();
  }

  
  stopCamera(): void {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    this.showCamera = false;
    this.videoElement = null;
  }

  removePhoto(index: number): void {
    this.photos.splice(index, 1);
  }

  nextStep(): void {
    if (this.currentStep < 3) {
      this.currentStep++;
    }
  }

  previousStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  onSubmit(): void {
    if (!this.validateForm()) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    // Convertir les photos en base64 si nécessaire
    const productData = {
      ...this.productForm,
      photos: this.photos,
      sourceType: 'camera_capture_only',
      securityLevel: 'strict'
    };

    this.productService.createProduct(productData).subscribe({
      next: (product) => {
        this.isSubmitting = false;
        alert('Produit publié avec succès ! Il sera visible après validation par notre équipe.');
        this.router.navigate(['/user/profile']);
      },
      error: (error) => {
        this.isSubmitting = false;
        this.errorMessage = error.message;
      }
    });
  }

  validateForm(): boolean {
    if (!this.productForm.titre || !this.productForm.description || !this.productForm.prix || !this.productForm.categorie || !this.productForm.etat || !this.productForm.localisation) {
      this.errorMessage = 'Veuillez remplir tous les champs obligatoires';
      return false;
    }

    if (this.photos.length === 0) {
      this.errorMessage = 'Veuillez prendre au moins une photo';
      return false;
    }

    if (this.photos.length > 5) {
      this.errorMessage = 'Vous ne pouvez pas ajouter plus de 5 photos';
      return false;
    }

    return true;
  }

  formatPrice(): string {
    return this.productForm.prix ? this.productForm.prix.toLocaleString('fr-FR') : '0';
  }
}