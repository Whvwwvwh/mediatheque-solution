/* Médiathèque Elsa Triolet et Louis Aragon — données de la démo
   Étages et espaces : d'après mediatheque.fontenay.fr (« Les espaces et les collections »).
   Livres : titres réels ; résumés rédigés pour la démo ; couvertures : Open Library.
   Disponibilités et avis : SIMULÉS (démo non officielle). */
window.MEDIA = {
  infos: {
    nom: "Médiathèque Elsa Triolet et Louis Aragon",
    adresse: "4, esplanade de la Sororité, 94120 Fontenay-sous-Bois",
    tel: "01 49 74 79 60",
    site: "https://mediatheque.fontenay.fr/fr/",
    horaires: [["Lundi", "Fermé"], ["Mardi", "12h – 18h30"], ["Mercredi", "10h – 18h30"], ["Jeudi", "12h – 18h30"], ["Vendredi", "12h – 18h30"], ["Samedi", "10h – 18h30"], ["Dimanche", "Fermé"]],
  },

  /* Étages réels du bâtiment (du haut vers le bas) */
  etages: [
    { id: "8", num: "8", nom: "La Canopée", accroche: "Collections ados et adultes", couleur: "#2F6B4F",
      texte: "Pôles Langues et littératures, Sciences et société. Salle de travail silencieuse, livres en grands caractères, FLE et DYS.",
      services: ["Salle de travail silencieuse", "Livres en grands caractères, FLE, DYS"] },
    { id: "7", num: "7", nom: "Le Belvédère", accroche: "Actualité, esprit critique, création", couleur: "#2C5A8C",
      texte: "Pôles Presse, Vie pratique, Information et numérique. Postes informatiques, atelier de création de 90 m².",
      services: ["Postes informatiques et imprimante", "Atelier de création (90 m²)", "Salle de travail en groupe", "Terrasse (actuellement fermée)"] },
    { id: "6", num: "6", nom: "Le Plateau", accroche: "Arts, cinéma, musique et jeux vidéo", couleur: "#8C3B5E",
      texte: "BD, mangas et comics ados-adultes, livres sur les arts, le cinéma et la musique, DVD, partitions, espace jeux vidéo.",
      services: ["Espace jeux vidéo", "Piano numérique", "Instruments et objets en prêt", "Salle de travail en groupe"] },
    { id: "5", num: "5", nom: "La Clairière", accroche: "Familles, bébés, enfants jusqu'à 11 ans", couleur: "#C77A1E",
      texte: "Albums, contes, premières lectures, romans et documentaires jeunesse, BD et mangas, pop-up, kamishibaï et jeux.",
      services: ["Jeux en prêt", "Presse jeunesse", "Fonds parentalité", "Espace de travail"] },
    { id: "0", num: "RdC", nom: "Hall d'accueil", accroche: "La porte d'entrée de la médiathèque", couleur: "#DA3838",
      texte: "Inscriptions, réservations, automates de prêt et de retour, salle Nellie-Bly, expositions et tables de coups de cœur.",
      services: ["Accueil et inscriptions", "Automates de prêt et retour", "Salle Nellie-Bly", "Le Refuge (cafétéria, ouverture prochaine)"] },
    { id: "-1", num: "−1", nom: "La Tanière", accroche: "Expériences numériques immersives", couleur: "#3B3355",
      texte: "Salle Georgia-O'Keeffe pour les expériences numériques immersives, casiers sécurisés.",
      services: ["Salle Georgia-O'Keeffe", "Casiers sécurisés"], sansLivres: true },
  ],

  /* Rayons : etage, code (début de cote), nom */
  rayons: [
    { id: "romans", etage: "8", code: "R", nom: "Romans", couleur: "#2F6B4F" },
    { id: "sf", etage: "8", code: "SF", nom: "Science-fiction & fantasy", couleur: "#3E5C9A" },
    { id: "polar", etage: "8", code: "P", nom: "Policiers & thrillers", couleur: "#9A3B3B" },
    { id: "poesie", etage: "8", code: "PT", nom: "Poésie & théâtre", couleur: "#7A5C9A" },
    { id: "vo", etage: "8", code: "VO", nom: "Langues étrangères", couleur: "#B07A2A" },
    { id: "sciences", etage: "8", code: "SC", nom: "Sciences & société", couleur: "#2F7A7A" },
    { id: "pratique", etage: "7", code: "VP", nom: "Vie pratique", couleur: "#C26A3A" },
    { id: "numerique", etage: "7", code: "IN", nom: "Information & numérique", couleur: "#2C5A8C" },
    { id: "bd", etage: "6", code: "BD", nom: "BD & romans graphiques", couleur: "#8C3B5E" },
    { id: "mangas", etage: "6", code: "M", nom: "Mangas & comics", couleur: "#C23A5A" },
    { id: "arts", etage: "6", code: "A", nom: "Arts, cinéma & musique", couleur: "#5A4A8C" },
    { id: "albums", etage: "5", code: "JA", nom: "Albums & contes", couleur: "#D9902A" },
    { id: "jeunesse", etage: "5", code: "JR", nom: "Romans jeunesse", couleur: "#3A8C5A" },
    { id: "coeur", etage: "0", code: "CC", nom: "Coups de cœur des bibliothécaires", couleur: "#DA3838" },
    { id: "nouveau", etage: "0", code: "N", nom: "Nouveautés", couleur: "#333333" },
  ],

  /* [titre, auteur, année, rayon, résumé, coupDeCoeur?] */
  livres: [
    // ---- Romans
    ["La Vie devant soi", "Romain Gary (Émile Ajar)", 1975, "romans", "À Belleville, Momo, petit garçon arabe, grandit chez Madame Rosa, ancienne prostituée qui élève les enfants des « femmes qui se défendent ». Une histoire d'amour filial bouleversante, prix Goncourt 1975.", true],
    ["L'Art de perdre", "Alice Zeniter", 2017, "romans", "De l'Algérie coloniale à la France d'aujourd'hui, trois générations d'une famille de harkis. Naïma part sur les traces d'un pays dont personne ne lui a parlé.", true],
    ["Le premier accroc coûte deux cents francs", "Elsa Triolet", 1945, "romans", "Quatre nouvelles écrites dans la Résistance, dont le titre reprend un message codé du Débarquement. Premier prix Goncourt attribué à une femme.", false],
    ["Aurélien", "Louis Aragon", 1944, "romans", "Dans le Paris des années 1920, Aurélien, ancien combattant désœuvré, tombe amoureux de Bérénice. Un grand roman d'amour et de désillusion.", false],
    ["L'Étranger", "Albert Camus", 1942, "romans", "Meursault, employé à Alger, commet un meurtre sur une plage écrasée de soleil. Un récit sec et troublant sur l'absurde.", false],
    ["Petit Pays", "Gaël Faye", 2016, "romans", "Gabriel, dix ans, vit une enfance heureuse au Burundi jusqu'à ce que la guerre civile et le génocide au Rwanda voisin fassent basculer son monde.", false],
    ["Chanson douce", "Leïla Slimani", 2016, "romans", "Un couple parisien engage Louise, nounou parfaite… jusqu'au drame. Prix Goncourt 2016.", false],
    ["La Plus Secrète Mémoire des hommes", "Mohamed Mbougar Sarr", 2021, "romans", "Un jeune écrivain sénégalais part sur les traces d'un auteur maudit disparu après un scandale littéraire. Prix Goncourt 2021.", false],
    ["Les Années", "Annie Ernaux", 2008, "romans", "Une autobiographie collective, de l'après-guerre aux années 2000, à travers photos, chansons et objets d'une époque.", false],
    ["Veiller sur elle", "Jean-Baptiste Andrea", 2023, "romans", "Dans l'Italie du XXe siècle, l'amitié entre Mimo, sculpteur de génie né pauvre, et Viola, fille d'aristocrates rebelle. Prix Goncourt 2023.", false],
    ["La Sœur de l'ombre", "Lucinda Riley", 2016, "romans", "Troisième tome des Sept Sœurs : Star, la plus discrète des sœurs, suit un indice qui la mène dans une librairie de Londres et vers ses origines.", true],
    ["Les Misérables", "Victor Hugo", 1862, "romans", "Jean Valjean, ancien forçat, cherche la rédemption, traqué par l'inspecteur Javert, dans la France du XIXe siècle.", false],
    ["Racines", "Alex Haley", 1976, "romans", "De Kunta Kinte, arraché à la Gambie et vendu comme esclave, jusqu'à l'auteur lui-même : la saga d'une famille afro-américaine sur sept générations.", true],

    // ---- SF & fantasy
    ["Ubik", "Philip K. Dick", 1969, "sf", "Joe Chip voit la réalité se dégrader autour de lui : les objets vieillissent, le temps régresse, et seul un mystérieux produit, Ubik, semble pouvoir l'arrêter.", true],
    ["Dune", "Frank Herbert", 1965, "sf", "Sur la planète désertique Arrakis, seule source de l'épice, le jeune Paul Atréides devient l'enjeu d'une lutte entre empires et peuples du désert.", false],
    ["Fondation", "Isaac Asimov", 1951, "sf", "Le mathématicien Hari Seldon prédit la chute de l'Empire galactique et fonde une organisation pour abréger l'âge sombre qui suivra.", false],
    ["1984", "George Orwell", 1949, "sf", "Winston Smith travaille à réécrire l'histoire au service de Big Brother, jusqu'au jour où il ose aimer et penser par lui-même.", false],
    ["Le Meilleur des mondes", "Aldous Huxley", 1932, "sf", "Une société où les humains sont conçus en laboratoire et conditionnés au bonheur. Un Sauvage venu d'ailleurs en révèle le prix.", false],
    ["Fahrenheit 451", "Ray Bradbury", 1953, "sf", "Montag est pompier : son métier est de brûler les livres. Une rencontre va l'amener à se demander ce qu'ils contiennent.", false],
    ["La Main gauche de la nuit", "Ursula K. Le Guin", 1969, "sf", "Un envoyé terrien arrive sur Géthen, planète glacée dont les habitants n'ont pas de genre fixe. Un classique de la SF et de la réflexion sur le genre.", false],
    ["Le Problème à trois corps", "Liu Cixin", 2008, "sf", "Pendant la Révolution culturelle, un signal est envoyé vers les étoiles. Des décennies plus tard, une physicienne découvre qu'on y a répondu.", false],
    ["La Horde du Contrevent", "Alain Damasio", 2004, "sf", "Vingt-trois personnages remontent un vent éternel jusqu'à sa source supposée. Un roman d'aventure et de langue unique.", false],
    ["Chien 51", "Laurent Gaudé", 2022, "sf", "Dans une ville rachetée par une multinationale, un ancien Grec devenu policier enquête sur un meurtre en zone pauvre. Une dystopie noire et humaine.", true],
    ["La Servante écarlate", "Margaret Atwood", 1985, "sf", "Dans la République de Gilead, les femmes fertiles sont réduites à leur fonction reproductive. Defred raconte et résiste.", false],
    ["Le Seigneur des anneaux", "J.R.R. Tolkien", 1954, "sf", "Frodon doit détruire l'Anneau unique avant que Sauron ne le retrouve. Le récit fondateur de la fantasy moderne.", false],

    // ---- Policiers
    ["Ils étaient dix", "Agatha Christie", 1939, "polar", "Dix personnes invitées sur une île isolée meurent une à une, selon une comptine. Le roman policier le plus vendu au monde.", false],
    ["Le Crime de l'Orient-Express", "Agatha Christie", 1934, "polar", "Un train bloqué par la neige, un passager poignardé, douze suspects : Hercule Poirot mène l'enquête.", false],
    ["Le Chien des Baskerville", "Arthur Conan Doyle", 1902, "polar", "Une malédiction familiale, un chien monstrueux sur la lande : Sherlock Holmes et Watson dans leur enquête la plus célèbre.", false],
    ["Pars vite et reviens tard", "Fred Vargas", 2001, "polar", "Des signes étranges apparaissent sur des portes à Paris, puis la peste semble revenir. Le commissaire Adamsberg enquête.", false],
    ["Les Hommes qui n'aimaient pas les femmes", "Stieg Larsson", 2005, "polar", "Le journaliste Mikael Blomkvist et la hackeuse Lisbeth Salander enquêtent sur une disparition vieille de quarante ans. Millénium, tome 1.", false],
    ["Shutter Island", "Dennis Lehane", 2003, "polar", "1954 : deux marshals arrivent sur une île-hôpital psychiatrique pour retrouver une patiente disparue. Rien n'est ce qu'il paraît.", false],
    ["Les Rivières pourpres", "Jean-Christophe Grangé", 1998, "polar", "Deux enquêtes, à Guernon et dans le Lot, convergent vers une université des Alpes et un terrible secret.", false],
    ["Le Silence des agneaux", "Thomas Harris", 1988, "polar", "L'agente du FBI Clarice Starling sollicite l'aide d'Hannibal Lecter pour arrêter un tueur en série.", false],

    // ---- Poésie & théâtre
    ["Le Fou d'Elsa", "Louis Aragon", 1963, "poesie", "Un vaste poème qui mêle la chute de Grenade en 1492 et l'amour d'Aragon pour Elsa Triolet.", false],
    ["Les Fleurs du mal", "Charles Baudelaire", 1857, "poesie", "Spleen et idéal, Paris et ses tableaux, le vin, la révolte : le recueil qui a fondé la poésie moderne.", false],
    ["Alcools", "Guillaume Apollinaire", 1913, "poesie", "« Sous le pont Mirabeau coule la Seine… » Un recueil libre, sans ponctuation, entre tradition et modernité.", false],
    ["Cyrano de Bergerac", "Edmond Rostand", 1897, "poesie", "Cyrano, poète et bretteur au grand nez, prête ses mots à Christian pour séduire Roxane, qu'il aime en secret.", false],
    ["En attendant Godot", "Samuel Beckett", 1952, "poesie", "Vladimir et Estragon attendent, au bord d'une route, un certain Godot qui ne viendra pas.", false],

    // ---- Langues étrangères
    ["Pride and Prejudice", "Jane Austen", 1813, "vo", "Elizabeth Bennet et Mr Darcy, entre orgueil et préjugés, dans l'Angleterre rurale. En version originale anglaise.", false],
    ["The Great Gatsby", "F. Scott Fitzgerald", 1925, "vo", "Les fêtes fastueuses de Jay Gatsby à Long Island, et son rêve de reconquérir Daisy. En version originale anglaise.", false],
    ["Cien años de soledad", "Gabriel García Márquez", 1967, "vo", "La saga de la famille Buendía dans le village imaginaire de Macondo. En version originale espagnole.", false],

    // ---- Sciences & société
    ["Sapiens", "Yuval Noah Harari", 2011, "sciences", "Comment Homo sapiens est devenu l'espèce dominante : révolutions cognitive, agricole et scientifique racontées pour tous.", false],
    ["Le Deuxième Sexe", "Simone de Beauvoir", 1949, "sciences", "« On ne naît pas femme : on le devient. » L'essai fondateur du féminisme moderne.", false],
    ["Une brève histoire du temps", "Stephen Hawking", 1988, "sciences", "Du big bang aux trous noirs, l'univers expliqué sans équations par l'un des plus grands physiciens.", false],
    ["Printemps silencieux", "Rachel Carson", 1962, "sciences", "L'enquête qui a révélé les dangers des pesticides et lancé le mouvement écologiste moderne.", false],
    ["Les Damnés de la terre", "Frantz Fanon", 1961, "sciences", "Un essai majeur sur la colonisation, la violence et la décolonisation.", false],
    ["Le Capital au XXIe siècle", "Thomas Piketty", 2013, "sciences", "Deux siècles de données sur les revenus et les patrimoines pour comprendre la dynamique des inégalités.", false],

    // ---- Vie pratique (7)
    ["Je sais cuisiner", "Ginette Mathiot", 1932, "pratique", "La bible de la cuisine familiale française : plus de 2 000 recettes, régulièrement mises à jour.", false],
    ["Ottolenghi Simple", "Yotam Ottolenghi", 2018, "pratique", "Des recettes généreuses et colorées, pensées pour peu d'ingrédients ou peu de temps.", false],
    ["La Magie du rangement", "Marie Kondo", 2011, "pratique", "La méthode KonMari : ne garder que ce qui procure de la joie, et ranger par catégorie.", false],
    ["Un rien peut tout changer", "James Clear", 2018, "pratique", "Comment de toutes petites habitudes, répétées, produisent de grands changements.", false],
    ["Petit Manuel de résistance contemporaine", "Cyril Dion", 2018, "pratique", "Récits et stratégies pour transformer le monde face à l'urgence écologique.", false],

    // ---- Information & numérique (7)
    ["L'Âge du capitalisme de surveillance", "Shoshana Zuboff", 2019, "numerique", "Comment les géants du numérique transforment nos comportements en données et en profits.", false],
    ["Internet rend-il bête ?", "Nicholas Carr", 2010, "numerique", "Une enquête sur les effets d'Internet sur notre attention, notre mémoire et notre façon de lire.", false],
    ["La Civilisation du poisson rouge", "Bruno Patino", 2019, "numerique", "Neuf secondes : notre capacité d'attention face aux écrans. Petit traité sur le marché de l'attention.", false],
    ["Petit traité de manipulation à l'usage des honnêtes gens", "Robert-Vincent Joule et Jean-Léon Beauvois", 1987, "numerique", "Les techniques d'influence du quotidien expliquées par la psychologie sociale, pour mieux s'en défendre.", false],

    // ---- BD (6)
    ["Persepolis", "Marjane Satrapi", 2000, "bd", "L'enfance et l'adolescence de Marjane en Iran, de la révolution islamique à l'exil. Un roman graphique autobiographique majeur.", false],
    ["Maus", "Art Spiegelman", 1986, "bd", "Le récit de la Shoah vécue par le père de l'auteur, où les Juifs sont des souris et les nazis des chats. Prix Pulitzer.", false],
    ["L'Arabe du futur", "Riad Sattouf", 2014, "bd", "L'enfance de l'auteur entre la Libye de Kadhafi, la Syrie d'Hafez el-Assad et la Bretagne.", false],
    ["Le Lotus bleu", "Hergé", 1936, "bd", "Tintin en Chine, aux prises avec des trafiquants d'opium, et son amitié avec Tchang.", false],
    ["Astérix le Gaulois", "René Goscinny et Albert Uderzo", 1961, "bd", "Le premier album : un village gaulois résiste encore et toujours à l'envahisseur grâce à la potion magique.", false],
    ["Blast", "Manu Larcenet", 2009, "bd", "Polza Mancini, interrogé par la police, raconte sa dérive et sa quête du « blast ». Un roman graphique noir et intense.", false],

    // ---- Mangas & comics (6)
    ["One Piece", "Eiichirō Oda", 1997, "mangas", "Luffy, garçon au corps élastique, prend la mer pour trouver le trésor légendaire et devenir le roi des pirates. Tome 1.", false],
    ["Akira", "Katsuhiro Ōtomo", 1982, "mangas", "Néo-Tokyo, 2019 : une bande de motards se retrouve mêlée à un projet militaire secret aux pouvoirs incontrôlables.", false],
    ["Watchmen", "Alan Moore et Dave Gibbons", 1986, "mangas", "Dans une Amérique alternative, d'anciens super-héros enquêtent sur le meurtre de l'un des leurs.", false],
    ["Le Voyage de Shuna", "Hayao Miyazaki", 1983, "mangas", "Un prince part vers l'ouest chercher une graine dorée pour sauver son peuple. Le conte illustré à l'aquarelle par Miyazaki.", false],

    // ---- Arts, cinéma, musique (6)
    ["Histoire de l'art", "Ernst Gombrich", 1950, "arts", "De la préhistoire à l'art contemporain, la référence pour comprendre l'histoire de l'art, claire et illustrée.", false],
    ["Hitchcock/Truffaut", "François Truffaut", 1966, "arts", "Cinquante heures d'entretiens entre deux cinéastes, film par film. Un livre culte sur la mise en scène.", false],
    ["Just Kids", "Patti Smith", 2010, "arts", "Le New York de la fin des années 1960 et l'amitié de la chanteuse avec le photographe Robert Mapplethorpe.", false],

    // ---- Albums & contes (5)
    ["Max et les Maximonstres", "Maurice Sendak", 1963, "albums", "Puni et envoyé au lit, Max s'embarque pour le pays des Maximonstres, dont il devient le roi.", false],
    ["La Chenille qui fait des trous", "Eric Carle", 1969, "albums", "Une petite chenille affamée mange tout ce qu'elle trouve, jour après jour, avant de devenir papillon.", false],
    ["Gruffalo", "Julia Donaldson", 1999, "albums", "Une petite souris rusée invente un monstre pour effrayer les prédateurs… qui existe vraiment.", false],
    ["Les Trois Brigands", "Tomi Ungerer", 1961, "albums", "Trois terribles brigands attaquent les carrosses, jusqu'au jour où ils rencontrent la petite Tiffany.", false],
    ["Julian au mariage", "Jessica Love", 2020, "albums", "À un mariage, Julian et son amie Marisol s'échappent pour une aventure pleine de fantaisie.", true],
    ["Le Petit Prince", "Antoine de Saint-Exupéry", 1943, "albums", "Un aviateur en panne dans le désert rencontre un petit prince venu d'une autre planète.", false],

    // ---- Romans jeunesse (5)
    ["Harry Potter à l'école des sorciers", "J.K. Rowling", 1997, "jeunesse", "Le jour de ses onze ans, Harry apprend qu'il est sorcier et entre à l'école de Poudlard.", false],
    ["Matilda", "Roald Dahl", 1988, "jeunesse", "Matilda, petite fille surdouée, affronte ses parents indifférents et la terrible directrice Mlle Legourdin.", false],
    ["Le Petit Nicolas", "René Goscinny et Jean-Jacques Sempé", 1959, "jeunesse", "Les bêtises et les copains du Petit Nicolas, racontés à hauteur d'enfant.", false],
    ["L'Enfant océan", "Jean-Claude Mourlevat", 1999, "jeunesse", "Sept frères s'enfuient de chez eux, guidés par le plus petit, Yann, qui ne parle pas.", false],
    ["Le Club des Cinq", "Enid Blyton", 1942, "jeunesse", "Claude, ses cousins et le chien Dagobert partent à l'aventure sur l'île de Kernach.", true],

    // ---- Nouveautés (RdC)
    ["Houris", "Kamel Daoud", 2024, "nouveau", "Aube, jeune femme muette depuis la guerre civile algérienne, s'adresse à l'enfant qu'elle porte. Prix Goncourt 2024.", false],
    ["Jacaranda", "Gaël Faye", 2024, "nouveau", "Milan, jeune Franco-Rwandais, découvre le Rwanda de sa mère et l'histoire d'un pays qui se reconstruit après le génocide.", false],
    ["Le Rêve du jaguar", "Miguel Bonnefoy", 2024, "nouveau", "À Maracaibo, la saga d'une famille vénézuélienne, d'un enfant abandonné devenu grand chirurgien à ses descendants.", false],
    ["La Nuit au cœur", "Nathacha Appanah", 2025, "nouveau", "Trois femmes, trois histoires de violences conjugales, dont celle de l'autrice. Un récit puissant et nécessaire.", false],
  ],
};

/* Identifiants de couvertures Open Library (0 = couverture générée), dans l'ordre des livres */
window.MEDIA.couvertures = [10374575,13168870,12732262,13169637,13151269,8807223,13099687,11273244,968944,0,0,12721865,13114145,5018327,11481354,13110557,9267242,9382676,12993656,10618463,15241322,6670450,14832338,8231851,14627060,11172296,11100465,15280512,892309,10779429,28990,977856,8580475,969029,8236412,4647361,8236320,376471,14348537,10590366,12627383,8634250,78169,10432365,3825693,14325884,7274591,12943934,10470345,12374508,12539702,10480056,8353262,0,10323233,983464,12648921,10210168,12636991,755245,962725,10840551,1020563,814967,7774899,13008994,13113097,969951,6671097,50842,7835968,8561698,3093993,10323246,10708272,15155833,12889769,12856967,3108048,962680,15115330,15174817,14831361,0];
