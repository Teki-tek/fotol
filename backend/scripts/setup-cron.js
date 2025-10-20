#!/usr/bin/env node

/**
 * Script de configuration du cron job pour le nettoyage automatique
 * Usage: node setup-cron.js
 */

const fs = require('fs');
const path = require('path');

function setupCronJob() {
  console.log('🔧 Configuration du cron job pour le nettoyage automatique...');

  // Contenu du script cron
  const cronScript = `#!/bin/bash
# Script cron pour FOTOL JAY - Nettoyage automatique des produits expirés
# Ce script s'exécute tous les lundis à 2h du matin

# Chemin vers le répertoire du projet
PROJECT_DIR="/home/fatousha/Documents/FOTOL/backend"

# Vérifier si le répertoire existe
if [ ! -d "$PROJECT_DIR" ]; then
    echo "Erreur: Répertoire projet non trouvé: $PROJECT_DIR" >&2
    exit 1
fi

# Aller dans le répertoire du projet
cd "$PROJECT_DIR"

# Vérifier si Node.js est installé
if ! command -v node &> /dev/null; then
    echo "Erreur: Node.js n'est pas installé" >&2
    exit 1
fi

# Exécuter le script de nettoyage
echo "🧹 Démarrage du nettoyage automatique des produits expirés..."
node scripts/cleanup-expired-products.js

# Vérifier le code de sortie
if [ $? -eq 0 ]; then
    echo "✅ Nettoyage terminé avec succès"
else
    echo "❌ Erreur lors du nettoyage" >&2
    exit 1
fi
`;

  // Écrire le script cron
  const cronScriptPath = path.join(__dirname, 'fotol-cleanup.sh');
  fs.writeFileSync(cronScriptPath, cronScript);
  console.log(`📝 Script cron créé: ${cronScriptPath}`);

  // Rendre le script exécutable
  try {
    require('child_process').execSync(`chmod +x "${cronScriptPath}"`);
    console.log('✅ Script rendu exécutable');
  } catch (error) {
    console.log('⚠️  Impossible de rendre le script exécutable automatiquement');
    console.log(`   Exécutez manuellement: chmod +x "${cronScriptPath}"`);
  }

  // Instructions pour l'installation du cron
  console.log('\n📋 Instructions d\'installation du cron job:');
  console.log('1. Copiez cette ligne dans votre crontab (crontab -e):');
  console.log('   0 2 * * 1 ' + cronScriptPath);
  console.log('2. Ou exécutez:');
  console.log(`   echo "0 2 * * 1 ${cronScriptPath}" | crontab -`);
  console.log('\n📅 Signification:');
  console.log('   - 0 2 * * 1 : Tous les lundis à 2h00 du matin');
  console.log('   - Vous pouvez modifier cette planification selon vos besoins');

  console.log('\n🔍 Pour vérifier les cron jobs actifs:');
  console.log('   crontab -l');

  console.log('\n✅ Configuration terminée!');
}

// Exécuter si appelé directement
if (require.main === module) {
  setupCronJob();
}

module.exports = { setupCronJob };