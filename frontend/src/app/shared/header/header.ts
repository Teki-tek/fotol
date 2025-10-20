import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class HeaderComponent implements OnInit, OnDestroy {
  isLoggedIn = false;
  currentUser: any = null;
  isMenuOpen = false;
  private subscription: Subscription = new Subscription();

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.subscription.add(
      this.authService.currentUser$.subscribe(user => {
        this.currentUser = user;
        this.isLoggedIn = this.authService.isLoggedIn();
      })
    );

    // Vérifier périodiquement le statut de connexion
    this.subscription.add(
      this.authService.currentUser$.subscribe(() => {
        this.isLoggedIn = this.authService.isLoggedIn();
      })
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  logout(): void {
    this.authService.logout();
    this.isMenuOpen = false;
    this.router.navigate(['/']);
  }

  navigateToProfile(): void {
    this.isMenuOpen = false;
    this.router.navigate(['/user/profile']);
  }

  navigateToDashboard(): void {
    this.isMenuOpen = false;
    this.router.navigate(['/user/dashboard']);
  }

  navigateToPublish(): void {
    this.isMenuOpen = false;
    this.router.navigate(['/product/publish']);
  }

  navigateToModeration(): void {
    this.isMenuOpen = false;
    this.router.navigate(['/moderation']);
  }

  navigateToNotifications(): void {
    this.isMenuOpen = false;
    this.router.navigate(['/notifications']);
  }

  isAdminOrModerator(): boolean {
    return this.authService.isAdmin();
  }

  isVip(): boolean {
    return this.authService.isVip();
  }
}