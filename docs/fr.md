# Click & Grow

Suivez vos jardins connectés Click & Grow depuis Gladys : niveau d'eau et lampe de culture.

## Installation

Dans Gladys, ouvrez **Intégrations**, puis le store d'intégrations externes, cherchez **Click & Grow** et cliquez sur **Installer**. Attendez le démarrage du conteneur.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez l'e-mail et le mot de passe de votre compte Click & Grow. Facultatif : l'intervalle de rafraîchissement (60 s minimum, 300 s par défaut) et le seuil d'eau basse (20 % par défaut). Enregistrez, puis utilisez **Tester la connexion**. L'intégration ne parle qu'au cloud Click & Grow (pas de connexion locale).

## Utilisation

Chaque jardin du compte apparaît comme un appareil avec deux fonctions : **Niveau d'eau** (%) et **Lampe de culture** (allumée/éteinte, lecture seule). Ajoutez-les à vos tableaux de bord et à vos scènes.

## Scènes et tableaux de bord

Déclencheurs : **Niveau d'eau bas** (le niveau a atteint le seuil) et **Eau remplie** (il est repassé au-dessus), avec le nom du jardin et le niveau comme variables. Action : **Actualiser les jardins**, avec les sorties _gardens_ et _low_water_. Widget : **Jardins**, avec la jauge d'eau et la lampe de 3 jardins au plus, et un bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-click-grow/issues).
