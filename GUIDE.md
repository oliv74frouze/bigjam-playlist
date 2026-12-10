# Playlist BiG Jam : mise en ligne avec Supabase + GitHub Pages

Résultat : une adresse du type `https://oliv74frouze.github.io/bigjam-playlist/` à partager dans le groupe WhatsApp. Chacun l'ouvre sur son téléphone ou son ordi, **sans compte**, et tout le monde voit les mêmes morceaux et inscriptions, en direct.

Fichiers :
- `index.html` : la page (avec l'import des morceaux de l'Excel intégré).
- `supabase.sql` : à coller une fois dans Supabase pour créer les tables.

## Ce qui est en place

- **Adresse :** https://oliv74frouze.github.io/bigjam-playlist/
- **Données :** dans ton projet Supabase existant **tablee** (l'offre gratuite limite à 2 projets actifs). Les tables sont préfixées `bigjam_` (`bigjam_soirees`, `bigjam_songs`, `bigjam_signups`, `bigjam_people`) et ne touchent pas aux autres tables de tablee.
- **Code :** dépôt public https://github.com/oliv74frouze/bigjam-playlist (GitHub Pages, branche `main`).
- Pour modifier la page : éditer `index.html` dans le dépôt, la mise à jour en ligne prend environ une minute.

## Premier lancement

1. Ouvre l'adresse. La page dit « La playlist est vide ».
2. Clique **Importer la playlist de l'Excel** (une seule fois) : 17 listes, 409 morceaux, toutes les inscriptions.
3. Choisis ton nom en haut et partage le lien dans le groupe.

Pour chaque musicien : ouvrir le lien, choisir son nom dans « Je suis » (ou « + Ajouter mon nom »), puis cliquer les « + » des instruments qu'il **peut** jouer. Sur téléphone, « Me positionner » sous chaque morceau affiche tous les instruments. Astuce : « Ajouter à l'écran d'accueil » pour l'avoir comme une appli.

## Bon à savoir

- **Qui peut modifier ?** Toute personne qui a le lien, comme pour l'Excel partagé. Garde-le dans le groupe.
- **Mise en veille Supabase (offre gratuite) :** un projet sans aucune visite pendant 7 jours est mis en pause. Tu reçois un e-mail avant. Les données sont conservées : pour relancer, ouvre le tableau de bord Supabase > le projet > **Resume project**. Si le groupe ouvre la page au moins une fois par semaine, ça n'arrive pas.
- **Dépôt public :** le code de la page et les prénoms de l'import Excel sont visibles sur GitHub. La clé « anon » est faite pour être publique. Les données vivantes, elles, sont dans Supabase.
- **Sauvegarde :** Supabase > Table Editor > chaque table > **Export to CSV**.
- Sans URL ni clé, la page tourne en **mode démo** (bandeau jaune) : rien n'est partagé.

## Admins (Nico et Arnaud)

- Quand on choisit « Nico » ou « Arnaud » dans « Je suis », on voit toutes les listes (onglets), on peut créer une soirée, la modifier ou la supprimer, et copier un morceau d'une soirée à une autre.
- Les autres voient seulement la liste en cours : la plus récente, celle qui est en premier dans les onglets. Une nouvelle soirée créée par un admin devient donc la liste en cours pour tout le monde.
- Ce n'est pas un mot de passe : quelqu'un qui choisirait « Nico » dans la liste verrait aussi les onglets. La liste des admins est en haut du script (`ADMINS`).

## Notifications

- Chacun touche « 🔔 Activer les notifs » en haut de la page et accepte. Il reçoit ensuite une notification à chaque nouveau morceau (sauf pour ceux qu'il propose lui-même).
- **iPhone :** il faut d'abord ajouter Big Jam à l'écran d'accueil (Partager > « Sur l'écran d'accueil »), l'ouvrir depuis l'icône, puis activer les notifs. Apple ne permet pas les notifications depuis Safari directement.
- Côté Supabase : fonction `bigjam-push` (Edge Functions) et tables `bigjam_push`, `bigjam_secret`, `bigjam_notified` (fichier `push.sql`), inaccessibles avec la clé publique.
