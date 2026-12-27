export interface Element { id: string; titre: string; travail: string; trace: { texte: string; href: string }; niveau: string }
export interface Competence { nom: string; resume: string; elements: Element[] }

export const competences: Competence[] = [
  {
    nom: 'Optimiser',
    resume: 'Choisir la bonne structure, la bonne méthode, et mesurer ce que cela change.',
    elements: [
      { id: 'c2-structures', titre: 'Structures de données complexes', travail: "Dans Dominion, chaque carte circule entre des zones : main, pioche, défausse, réserve. Je les ai manipulées comme des objets, avec des piles qui peuvent s'épuiser. Au lycée, j'avais déjà utilisé un arbre binaire pour Croco.", trace: { texte: 'Test unitaire de Dominion', href: '/projets/dominion/' }, niveau: "Je sais choisir et manipuler ces structures. Je veux mieux les concevoir avant de coder." },
      { id: 'c2-algorithmes', titre: 'Techniques algorithmiques', travail: "Pour le Blackjack, notre binôme a utilisé la méthode de Monte-Carlo : répéter un tirage un très grand nombre de fois pour estimer une probabilité. Nous avons augmenté le nombre de tirages jusqu'à obtenir un résultat stable.", trace: { texte: 'Résultats du Blackjack', href: '/projets/blackjack/' }, niveau: "Je comprends la méthode et ses limites. Je veux approfondir les statistiques." },
      { id: 'c2-securisation', titre: 'Sécurisation des données et du code', travail: "Mon plugin de temps limité fait contrôler la durée par le serveur, pas par le navigateur. Une réponse tardive est refusée, même si elle est juste et même si la page a été modifiée.", trace: { texte: 'Plugin de Break the Code', href: '/projets/break-the-code/' }, niveau: "J'applique le principe : ne jamais faire confiance à ce qui vient du navigateur." },
      { id: 'c2-impact', titre: 'Impact environnemental et sociétal', travail: "Notre analyse PESTEL sur l'IA étudie sa consommation d'électricité et d'eau, le renouvellement rapide du matériel, la confiance dans l'information et l'avenir de certains métiers.", trace: { texte: "S'informe-t-on mieux grâce à l'IA ?", href: '/projets/#mieux-informe-avec-ia' }, niveau: "Je sais analyser ces impacts. Je dois encore apprendre à les mesurer sur mes propres projets." },
    ],
  },
  {
    nom: 'Administrer',
    resume: 'Installer, relier et protéger des machines et des services.',
    elements: [
      { id: 'c3-applications', titre: 'Applications communicantes', travail: "Pour le coworking, notre équipe a relié un serveur web, PHP et une base PostgreSQL. Une page de test confirme que chaque élément répond et que la base est joignable.", trace: { texte: "Réseau d'un coworking", href: '/projets/#reseau-coworking' }, niveau: "Je sais relier ces services et vérifier qu'ils se répondent." },
      { id: 'c3-serveurs', titre: 'Serveurs et services virtualisés', travail: "Le prototype du coworking tourne dans une machine virtuelle Ubuntu. Sur le CTF, l'équipe a déployé CTFd et les défis dans des conteneurs Docker : j'ai vérifié leur fonctionnement et je surveille l'espace disque avant chaque déploiement.", trace: { texte: "Réseau d'un coworking", href: '/projets/#reseau-coworking' }, niveau: "Je suis à l'aise pour exploiter ces services. Je veux déployer seul une infrastructure complète." },
      { id: 'c3-securite', titre: 'Sécurité des services et des données', travail: "Au premier sprint du CTF, j'ai sécurisé le serveur : comptes personnels, SSH par clé, pare-feu UFW et Fail2ban. Pour installer mon plugin, j'ai sauvegardé la base et préparé un retour arrière.", trace: { texte: 'Break the Code', href: '/projets/break-the-code/' }, niveau: "C'est le domaine que je veux approfondir pendant mon stage." },
    ],
  },
  {
    nom: 'Gérer',
    resume: 'Organiser des données, les nettoyer, les protéger et les rendre lisibles.',
    elements: [
      { id: 'c4-modeles', titre: 'Modèles de données', travail: "Pour le club de plongée, nous avons traduit des règles réelles en modèle entité-association, puis en 15 tables SQL. La base de scolarité en compte 19.", trace: { texte: 'Modèle du club de plongée', href: '/projets/#club-de-plongee' }, niveau: "Je sais passer d'un besoin à un modèle, puis à une base." },
      { id: 'c4-confidentialite', titre: 'Confidentialité des données', travail: "Sur le CTF, une adresse secrète était écrite dans le code : je l'ai déplacée dans une variable d'environnement. L'analyse PESTEL m'a aussi fait travailler sur le RGPD.", trace: { texte: 'Break the Code', href: '/projets/break-the-code/' }, niveau: "Ma preuve est encore légère : c'est l'apprentissage que je dois le plus renforcer." },
      { id: 'c4-restitution', titre: 'Restitution des données', travail: "14 vues SQL transforment la base de scolarité en résultats lisibles : moyennes pondérées, classement par semestre, comparaisons entre groupes d'étudiants.", trace: { texte: 'Vue SQL de la base de scolarité', href: '/projets/#base-de-scolarite' }, niveau: "Je sais construire une vue utile à partir de plusieurs tables." },
      { id: 'c4-heterogenes', titre: 'Données hétérogènes', travail: "Nous avons importé des fichiers CSV dans la base, écrit 14 contrôles pour repérer les incohérences, puis les corrections : notes hors barème, doublons, accents abîmés.", trace: { texte: 'Base de scolarité', href: '/projets/#base-de-scolarite' }, niveau: "Je sais repérer et corriger des données incohérentes." },
    ],
  },
];
