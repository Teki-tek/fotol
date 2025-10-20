export interface Notification {
  id: string;
  titre: string;
  message: string;
  type: 'GENERALE' | 'PRODUIT_EXPIRE' | 'PRODUIT_VALIDE' | 'PRODUIT_REJETE' | 'RAPPEL';
  estLue: boolean;
  dateCreation: string;
  utilisateurId: string;
}

export interface CreateNotificationRequest {
  titre: string;
  message: string;
  type: 'GENERALE' | 'PRODUIT_EXPIRE' | 'PRODUIT_VALIDE' | 'PRODUIT_REJETE' | 'RAPPEL';
  utilisateurId: string;
}

export interface NotificationStats {
  total: number;
  nonLues: number;
  parType: {
    GENERALE: number;
    PRODUIT_EXPIRE: number;
    PRODUIT_VALIDE: number;
    PRODUIT_REJETE: number;
    RAPPEL: number;
  };
}