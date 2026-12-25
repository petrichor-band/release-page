# Petrichor · Release pages

- [Stay](https://petrichor-band.github.io/release-page/stay/) conserve aussi les anciens liens à la racine avec leurs paramètres.
- [T.O.Y.K.](https://petrichor-band.github.io/release-page/toyk/) reste en annonce sans collecte tant qu’aucun lien HTTPS n’est renseigné.

## Paramètres pour Meta Ads

```text
utm_source=meta&utm_campaign=Stay%20d%C3%A9cembre%202026&utm_music_part=breakdown&utm_content=studio
```

| Dimension | Nouveau lien | Stockage actuel et anciens liens |
| --- | --- | --- |
| Source | utm_source | utm_source |
| Campaign | utm_campaign | utm_medium |
| Music Part | utm_music_part | utm_campaign |
| Creative | utm_content | utm_content |

Pour les nouveaux liens, omettre utm_medium. Sa présence sans utm_music_part indique un ancien lien. Le site convertit les deux formats vers les mêmes colonnes pour conserver l’historique. Sans Medium ni Music Part, Campaign désigne la campagne. Les valeurs manquantes restent vides.

Le morceau vient de la page. Les sessions sont séparées par morceau et attribution, avec 30 minutes d’inactivité maximum. Seuls les liens HTTPS actifs déclenchent StreamingClick. Un clic sortant ne confirme aucune écoute.

## Avant la sortie de TOYK

1. Vérifier sur une simulation que la page transmet bien release_id = toyk.
2. Dans app.js, remplacer uniquement `toyk: null` par `toyk: "IDENTIFIANT_NUMERIQUE"` avec le numéro du pixel dédié. Sans identifiant, aucun pixel Meta ne démarre pour TOYK.
3. Dans toyk/index.html, ajouter un href HTTPS à chaque destination confirmée et remplacer « Coming soon » par « Out now ». Le premier lien actif démarre la collecte.
4. Tester avec `node --test tests/tracking.cjs` (simulation sans réseau). GitHub Pages publie la racine de main.

## Migration appliquée dans Supabase

Les migrations release_attribution_and_reporting et require_release_on_sessions sont appliquées. Le fichier supabase/acquisition.sql documente les deux étapes. Ne pas le rejouer sur la base existante.

La fonction track v6 enregistre le morceau lors de la création d’une session, y compris si un clic arrive en premier. Elle refuse les valeurs absentes ou inconnues (400) et les conflits de morceau (409). Les liens historiques restent utilisables grâce au script actuel. Les anciennes versions du script sans release_id doivent être rechargées.

Le schéma privé release_reporting expose deux vues aux lecteurs autorisés. Filtrer chacune sur release_id (stay ou toyk). Pour les visites et les pages vues, utiliser acquisition. Pour les clics par plateforme, utiliser outbound_clicks. Exclure les sources nulles du bilan d’acquisition uniquement. Les colonnes UTM historiques restent intactes.
