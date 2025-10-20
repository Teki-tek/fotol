import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  currentUser: User | null = null;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  navigateToHome(): void {
    this.router.navigate(['/']);
  }

  navigateToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  navigateToRegister(): void {
    this.router.navigate(['/auth/register']);
  }

  navigateToProfile(): void {
    this.router.navigate(['/user/profile']);
  }

  navigateToPublish(): void {
    this.router.navigate(['/product/publish']);
  }

  navigateToModeration(): void {
    this.router.navigate(['/moderation/dashboard']);
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  isVip(): boolean {
    return this.authService.isVip();
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  getUserName(): string {
    return this.currentUser?.nom || '';
  }

  getUserRole(): string {
    return this.currentUser?.role || '';
  }
}