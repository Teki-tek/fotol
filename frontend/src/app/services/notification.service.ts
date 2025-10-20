import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Notification, CreateNotificationRequest, NotificationStats } from '../models/notification.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Récupérer toutes les notifications d'un utilisateur
   */
  getUserNotifications(userId: string): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.API_URL}/utilisateurs/${userId}/notifications`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Récupérer les notifications non lues
   */
  getUnreadNotifications(userId: string): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.API_URL}/utilisateurs/${userId}/notifications?nonLues=true`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Marquer une notification comme lue
   */
  markAsRead(notificationId: string): Observable<Notification> {
    return this.http.put<Notification>(`${this.API_URL}/notifications/${notificationId}/lire`, {})
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Marquer toutes les notifications comme lues
   */
  markAllAsRead(userId: string): Observable<void> {
    return this.http.put<void>(`${this.API_URL}/utilisateurs/${userId}/notifications/tout-lire`, {})
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Supprimer une notification
   */
  deleteNotification(notificationId: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/notifications/${notificationId}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Créer une nouvelle notification (admin/modérateur)
   */
  createNotification(notificationData: CreateNotificationRequest): Observable<Notification> {
    return this.http.post<Notification>(`${this.API_URL}/notifications`, notificationData)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Récupérer les statistiques des notifications
   */
  getNotificationStats(userId: string): Observable<NotificationStats> {
    return this.http.get<NotificationStats>(`${this.API_URL}/utilisateurs/${userId}/notifications/statistiques`)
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
          errorMessage = 'Notification non trouvée';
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