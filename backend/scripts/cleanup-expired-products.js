#!/usr/bin/env node

/**
 * Script de nettoyage automatique des produits expirés
 * À exécuter chaque semaine pour supprimer les produits de plus de 7 jours
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function cleanupExpiredProducts() {
  console.log('🧹 Démarrage du nettoyage des produits expirés...');

  try {
    // Récupérer les produits expirés (plus de 7 jours)
    const expiredProducts = await prisma.produit.findMany({
      where: {
        statut: {
          in: ['VALIDE', 'EN_ATTENTE']
        },
        dateExpiration: {
          lt: new Date()
        }
      },
      include: {
        utilisateur: true
      }
    });

    console.log(`📊 ${expiredProducts.length} produits trouvés à expiration`);

    if (expiredProducts.length === 0) {
      console.log('✅ Aucun produit à supprimer');
      return;
    }

    // Mettre à jour le statut des produits expirés
    const updatePromises = expiredProducts.map(product =>
      prisma.produit.update({
        where: { id: product.id },
        data: {
          statut: 'EXPIRE'
        }
      })
    );

    await Promise.all(updatePromises);

    // Créer des notifications pour les utilisateurs concernés
    const notificationPromises = expiredProducts.map(product =>
      prisma.notification.create({
        data: {
          titre: 'Produit expiré',
          message: `Votre produit "${product.titre}" a été automatiquement supprimé car il datait de plus de 7 jours.`,
          type: 'PRODUIT_EXPIRE',
          utilisateurId: product.utilisateurId
        }
      })
    );

    await Promise.all(notificationPromises);

    console.log(`✅ ${expiredProducts.length} produits marqués comme expirés`);
    console.log(`🔔 ${expiredProducts.length} notifications créées`);

    // Statistiques par utilisateur
    const userStats = {};
    expiredProducts.forEach(product => {
      if (!userStats[product.utilisateurId]) {
        userStats[product.utilisateurId] = 0;
      }
      userStats[product.utilisateurId]++;
    });

    console.log('\n📈 Statistiques par utilisateur:');
    for (const [userId, count] of Object.entries(userStats)) {
      const user = expiredProducts.find(p => p.utilisateurId === parseInt(userId))?.utilisateur;
      console.log(`   ${user?.nom || 'Utilisateur inconnu'} (${userId}): ${count} produits`);
    }

  } catch (error) {
    console.error('❌ Erreur lors du nettoyage:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Exécuter le script si appelé directement
if (require.main === module) {
  cleanupExpiredProducts()
    .then(() => {
      console.log('🎉 Nettoyage terminé avec succès');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Échec du nettoyage:', error);
      process.exit(1);
    });
}

module.exports = { cleanupExpiredProducts };