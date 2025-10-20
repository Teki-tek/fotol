import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { NotificationService } from '../../services/notification.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/product.model';
import { Notification } from '../../models/notification.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  products: Product[] = [];
  notifications: Notification[] = [];
  stats: any = {};
  isLoading = true;

  constructor(
    private productService: ProductService,
    private notificationService: NotificationService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.isLoading = true;
    this.productService.getUserProducts('me').subscribe({
      next: products => {
        this.products = products;
        this.isLoading = false;
      }
    });
    this.productService.getUserStats('me').subscribe({
      next: stats => {
        this.stats = stats;
      }
    });
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      this.notificationService.getUserNotifications(currentUser.id).subscribe({
        next: (notifications: Notification[]) => {
          this.notifications = notifications;
        },
        error: err => {
          this.notifications = [];
        }
      });
    }
  }

  getCountByStatut(statut: string): number {
    return this.products ? this.products.filter(p => p.statut === statut).length : 0;
  }
}
