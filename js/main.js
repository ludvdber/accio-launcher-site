/* ===========================================
   ACCIO LAUNCHER — V2
   =========================================== */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* --- Crossfade hero video poster→playing --- */
  var heroVid = document.querySelector('.hero-video');
  if (heroVid) {
    heroVid.addEventListener('playing', function () { heroVid.classList.add('playing'); });
  }

  /* --- Particles --- */
  var c = document.getElementById('particles');
  var ctx = c.getContext('2d');
  var ps = [], N = 30, running = false;

  function resize() { c.width = innerWidth; c.height = innerHeight; }

  function make(init) {
    var g = Math.random() > 0.3;
    var o = Math.random() * 0.4 + 0.1;
    return {
      x: Math.random() * c.width,
      y: init ? Math.random() * c.height : c.height + 10,
      r: Math.random() * 1.8 + 0.5,
      s: Math.random() * 0.35 + 0.1,
      osc: Math.random() * 1.2 + 0.4,
      os: Math.random() * 0.007 + 0.002,
      ph: Math.random() * Math.PI * 2,
      col: g ? 'rgba(214,167,44,' + o + ')' : 'rgba(190,190,210,' + o + ')'
    };
  }

  function tick() {
    if (!running) return;
    ctx.clearRect(0, 0, c.width, c.height);
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      p.y -= p.s;
      p.ph += p.os;
      ctx.beginPath();
      ctx.arc(p.x + Math.sin(p.ph) * p.osc, p.y, p.r, 0, 6.28);
      ctx.fillStyle = p.col;
      ctx.fill();
      if (p.y < -10) ps[i] = make(false);
    }
    requestAnimationFrame(tick);
  }

  if (!reduced) {
    resize();
    for (var i = 0; i < N; i++) ps.push(make(true));
    running = true;
    tick();
    var rt;
    addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resize, 150); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) running = false;
      else { running = true; tick(); }
    });
  }

  /* --- Nav scroll --- */
  var nav = document.getElementById('nav');
  var prog = document.getElementById('nav-progress');
  addEventListener('scroll', function () {
    if (nav) nav.classList.toggle('scrolled', scrollY > 60);
    if (prog) {
      var h = document.documentElement.scrollHeight - innerHeight;
      prog.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
    }
  });

  /* --- Burger menu --- */
  var burger = document.getElementById('nav-burger');
  var navLinks = document.getElementById('nav-links');
  if (burger && navLinks) {
    burger.addEventListener('click', function () {
      var open = burger.classList.toggle('open');
      navLinks.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
    });
    // Close on link click
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        burger.classList.remove('open');
        navLinks.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* --- Background music toggle --- */
  var bgMusic = document.getElementById('bg-music');
  var musicBtn = document.getElementById('nav-music');
  if (bgMusic && musicBtn) {
    bgMusic.volume = 0.15;
    var musicPlaying = false;
    musicBtn.classList.add('muted');
    musicBtn.addEventListener('click', function () {
      if (musicPlaying) {
        bgMusic.pause();
        musicBtn.classList.remove('playing');
        musicBtn.classList.add('muted');
      } else {
        bgMusic.play().catch(function () {});
        musicBtn.classList.add('playing');
        musicBtn.classList.remove('muted');
      }
      musicPlaying = !musicPlaying;
    });
  }

  /* --- Game grid: click to expand detail inline --- */
  var gameDescs = {
    fr: [
      { y:'2001', t:'À l\'école des sorciers', d:'Jeu d\'action-aventure en 3D où vous incarnez Harry lors de sa première année à Poudlard. Apprenez les sortilèges comme Flipendo et Lumos, explorez le château et ses environs, collectez les dragées surprises de Bertie Crochue et les cartes de sorciers célèbres. Des cours de vol sur balai aux affrontements dans les souterrains, revivez l\'aventure qui a fait découvrir Poudlard à toute une génération de joueurs.' },
      { y:'2002', t:'La Chambre des secrets', d:'Retournez à Poudlard pour une deuxième année encore plus riche. Le château est désormais un véritable monde ouvert à explorer librement entre les cours. Nouveaux sortilèges, duels de sorciers, matchs de Quidditch jouables et un bestiaire élargi avec les elfes de maison, les acromantules et le Basilic. Le jeu qui a défini ce que pouvait être un monde Harry Potter interactif.' },
      { y:'2003', t:'Coupe du Monde de Quidditch', d:'Un jeu entièrement consacré au Quidditch. Vous commencez avec l\'équipe de votre maison à Poudlard, puis vous jouez la Coupe du Monde avec l\'une des neuf équipes nationales. On peut y jouer à deux sur le même écran.' },
      { y:'2004', t:'Le Prisonnier d\'Azkaban', d:'Pour la première fois, jouez trois personnages : Harry, Ron et Hermione. Chacun possède des capacités uniques indispensables pour résoudre les énigmes. Harry repousse les Détraqueurs avec Expecto Patronum, Hermione transforme les statues en créatures, Ron attire les objets à lui avec Carpe Retractum. Le gameplay coopératif donne une vraie profondeur à l\'exploration de Poudlard et de ses environs, de la Cabane Hurlante à la Forêt Interdite.' },
      { y:'2005', t:'La Coupe de feu', d:'Le Tournoi des Trois Sorciers en coopération jusqu\'à 3 joueurs. Affrontez le Magyar à pointes, plongez dans le Lac Noir et parcourez le labyrinthe du Tournoi. Le jeu mise sur l\'action et le travail d\'équipe : lancez des sorts combinés, protégez vos alliés et adaptez votre stratégie à chaque épreuve. Un gameplay nerveux qui change radicalement du reste de la série.' },
      { y:'2007', t:'L\'Ordre du Phénix', d:'Poudlard en monde ouvert comme jamais auparavant. Chaque couloir, chaque salle, chaque passage secret est modélisé et explorable librement. Recrutez les membres de l\'Armée de Dumbledore, apprenez de nouveaux sorts en traçant des gestes avec la baguette, et affrontez Ombrage et les Mangemorts. La représentation la plus fidèle et la plus ambitieuse du château jamais créée dans un jeu vidéo.' },
      { y:'2009', t:'Le Prince de sang-mêlé', d:'Trois piliers de gameplay : les duels de sorciers en temps réel, la préparation de potions et l\'exploration libre de Poudlard. Le château s\'est encore enrichi avec de nouvelles zones et des missions secondaires. Affrontez des adversaires de plus en plus redoutables en duel, maîtrisez l\'art subtil des potions du Prince de Sang-Mêlé, et découvrez les secrets les plus sombres de l\'école.' },
      { y:'2010', t:'Les Reliques de la Mort — Partie 1', d:'Rupture totale avec les épisodes précédents. Fini l\'exploration de Poudlard : place à un jeu d\'action à la troisième personne où Harry, Ron et Hermione fuient les Mangemorts à travers l\'Angleterre. Système de couverture, sorts offensifs variés et missions d\'infiltration. Du Ministère de la Magie à la forêt de Dean, la chasse aux Horcruxes commence.' },
      { y:'2011', t:'Les Reliques de la Mort — Partie 2', d:'La Bataille de Poudlard. Le dernier jeu de la série concentre toute son action sur l\'affrontement final. Incarnez Harry, mais aussi Hermione, Ron, Ginny, Seamus, Neville et même le Professeur McGonagall dans des missions variées. Défendez le château salle par salle, détruisez les derniers Horcruxes et affrontez Voldemort dans un duel ultime.' }
    ],
    en: [
      { y:'2001', t:'Philosopher’s Stone', d:'A 3D action-adventure where you play Harry through his first year at Hogwarts. Learn spells like Flipendo and Lumos, explore the castle and its grounds, and collect Bertie Bott’s Every Flavour Beans and Famous Witches and Wizards cards. From flying lessons to the dungeons below, relive the adventure that introduced a whole generation of players to Hogwarts.' },
      { y:'2002', t:'Chamber of Secrets', d:'Back to Hogwarts for a second year with far more to do. The castle becomes a true open world you can roam freely between lessons. New spells, wizard duels, playable Quidditch matches and a bigger bestiary, with house-elves, giant spiders and the Basilisk. The game that set the standard for what a Harry Potter game could be.' },
      { y:'2003', t:'Quidditch World Cup', d:'A whole game about Quidditch. You start with your house team at Hogwarts, then play the World Cup with one of nine national teams. Two people can play on the same screen.' },
      { y:'2004', t:'Prisoner of Azkaban', d:'For the first time you play as three characters — Harry, Ron and Hermione — each with abilities you’ll need to solve the puzzles. Harry drives off Dementors with Expecto Patronum, Hermione turns statues into creatures, and Ron pulls things towards him with Carpe Retractum. Working as a team gives real depth to exploring Hogwarts and beyond, from the Shrieking Shack to the Forbidden Forest.' },
      { y:'2005', t:'Goblet of Fire', d:'The Triwizard Tournament, in co-op for up to three players. Face the Hungarian Horntail, dive into the Black Lake and find your way through the maze. This one is all about action and teamwork: cast combined spells, protect your friends and adapt your tactics to each task. Fast-paced action unlike anything else in the series.' },
      { y:'2007', t:'Order of the Phoenix', d:'Hogwarts as you’ve never seen it: a fully open castle where every corridor, room and secret passage can be explored. Recruit Dumbledore’s Army, learn new spells with wand gestures, and stand up to Umbridge and the Death Eaters. The most faithful and ambitious version of the castle ever put in a video game.' },
      { y:'2009', t:'Half-Blood Prince', d:'Three ways to play: real-time wizard duels, potion-making and free exploration of Hogwarts. The castle is bigger than ever, with new areas and side quests. Take on tougher and tougher opponents, master the Half-Blood Prince’s potions and uncover the school’s darkest secrets.' },
      { y:'2010', t:'Deathly Hallows — Part 1', d:'A complete change of direction. Hogwarts is behind you: this is a third-person action game, with Harry, Ron and Hermione on the run from the Death Eaters across England. Take cover, fight with a range of attack spells and slip through stealth missions. From the Ministry of Magic to the Forest of Dean, the hunt for the Horcruxes begins.' },
      { y:'2011', t:'Deathly Hallows — Part 2', d:'The Battle of Hogwarts. The last game in the series is all about the final showdown. Play as Harry, but also as Hermione, Ron, Ginny, Seamus, Neville and even Professor McGonagall. Defend the castle room by room, destroy the last Horcruxes and face Voldemort in one final duel.' }
    ],
    es: [
      { y:'2001', t:'La piedra filosofal', d:'Aventura de acción en 3D en la que te pones en la piel de Harry durante su primer curso en Hogwarts. Aprende hechizos como Flipendo y Lumos, explora el castillo y sus alrededores, y colecciona grageas Bertie Bott de todos los sabores y cromos de magos famosos. De las clases de vuelo a los subterráneos del castillo, revive la aventura con la que toda una generación de jugadores descubrió Hogwarts.' },
      { y:'2002', t:'La cámara secreta', d:'Vuelve a Hogwarts para un segundo curso con mucho más que hacer. El castillo se convierte en un auténtico mundo abierto que puedes recorrer libremente entre clase y clase. Nuevos hechizos, duelos de magos, partidos de quidditch y un bestiario más amplio, con elfos domésticos, acromántulas y el basilisco. El juego que marcó cómo tenía que ser un Harry Potter interactivo.' },
      { y:'2003', t:'Quidditch, Copa del Mundo', d:'Un juego dedicado por completo al quidditch. Empiezas con el equipo de tu casa en Hogwarts y después juegas la Copa del Mundo con una de las nueve selecciones. Pueden jugar dos personas en la misma pantalla.' },
      { y:'2004', t:'El prisionero de Azkaban', d:'Por primera vez juegas con tres personajes —Harry, Ron y Hermione—, cada uno con habilidades propias que necesitarás para resolver los acertijos. Harry ahuyenta a los dementores con Expecto Patronum, Hermione convierte las estatuas en criaturas y Ron atrae objetos hacia él con Carpe Retractum. Jugar en equipo le da mucha más profundidad a explorar Hogwarts y sus alrededores, de la Casa de los Gritos al Bosque Prohibido.' },
      { y:'2005', t:'El cáliz de fuego', d:'El Torneo de los Tres Magos en cooperativo, hasta para tres jugadores. Enfréntate al Colacuerno Húngaro, sumérgete en el Lago Negro y recorre el laberinto. Aquí mandan la acción y el trabajo en equipo: lanza hechizos combinados, protege a tus compañeros y adapta tu estrategia a cada prueba. Un ritmo frenético que no se parece a nada del resto de la saga.' },
      { y:'2007', t:'La Orden del Fénix', d:'Un Hogwarts abierto como nunca se había visto: cada pasillo, cada sala y cada pasadizo secreto se puede recorrer libremente. Recluta al Ejército de Dumbledore, aprende nuevos hechizos con gestos de varita y plántales cara a Umbridge y a los mortífagos. La versión más fiel y ambiciosa del castillo que se ha hecho nunca en un videojuego.' },
      { y:'2009', t:'El misterio del príncipe', d:'Tres formas de jugar: duelos de magos en tiempo real, preparación de pociones y exploración libre de Hogwarts. El castillo es más grande que nunca, con nuevas zonas y misiones secundarias. Enfréntate a rivales cada vez más duros, domina las pociones del Príncipe Mestizo y descubre los secretos más oscuros del colegio.' },
      { y:'2010', t:'Las Reliquias de la Muerte — Parte 1', d:'Un cambio radical respecto a las entregas anteriores. Se acabó explorar Hogwarts: es un juego de acción en tercera persona en el que Harry, Ron y Hermione huyen de los mortífagos por toda Inglaterra. Coberturas, hechizos de ataque variados y misiones de sigilo. Del Ministerio de Magia al bosque de Dean, empieza la caza de los Horrocruxes.' },
      { y:'2011', t:'Las Reliquias de la Muerte — Parte 2', d:'La Batalla de Hogwarts. El último juego de la saga se centra por completo en el enfrentamiento final. Juega como Harry, pero también como Hermione, Ron, Ginny, Seamus, Neville e incluso la profesora McGonagall. Defiende el castillo sala por sala, destruye los últimos Horrocruxes y enfréntate a Voldemort en un duelo final.' }
    ]
  };
  var bgMap = [
    'assets/backgrounds/hp1.jpg','assets/backgrounds/hp2.jpg','assets/backgrounds/qwc.jpg',
    'assets/backgrounds/hp3.jpg',
    'assets/backgrounds/hp4.jpg','assets/backgrounds/hp5.jpg','assets/backgrounds/hp6.jpg',
    'assets/backgrounds/hp7a.jpg','assets/backgrounds/hp7b.jpg'
  ];

  // « Ce que corrige Accio », sous le résumé de chaque fiche : la question qu'on
  // se pose avant de télécharger (« pourquoi pas la version que j'ai déjà ? »).
  // Une paire par ligne : ce qui n'allait pas, puis ce que fait Accio. Tiré du
  // catalogue publié et du README du correctif : rien qui n'ait été vu en jeu.
  // Pas d'accolade dans les textes : les tests découpent cet objet à la main.
  var gameFixes = {
    fr: {
      titre: 'Ce que corrige Accio',
      jeux: [
        [
          ['Pensé pour les écrans carrés d’il y a vingt ans.', 'En 16:9 et en 1920×1080, menus agrandis pour rester lisibles.'],
          ['Alt+Tab pouvait le faire planter.', 'Il tourne dans une fenêtre sans bordure : Alt+Tab sans risque.'],
          ['Contours en escalier, textures floues.', 'Contours lissés, textures nettes, ombres et reflets plus riches.'],
          ['Le menu vidéo proposait deux affichages absents du jeu, qui l’empêchaient de redémarrer.', 'Retirés, et l’affichage est remis en ordre à chaque lancement.'],
          ['Des saccades en cours de niveau.', 'Les textures sont chargées d’avance.'],
          ['Un menu des sauvegardes sans images.', 'Chaque sauvegarde a sa vignette.'],
          ['Un texte minuscule sur les écrans d’aujourd’hui.', 'Redessiné à la taille de l’image, taille au choix.']
        ],
        [
          ['Livré en 640×480 et en 16 bits.', 'Démarre en 1920×1080, en 16:9 et en couleurs 32 bits, menus agrandis.'],
          ['Son affichage par défaut désignait des fichiers absents.', 'Corrigé, et remis en ordre à chaque lancement.'],
          ['Le détail des objets était bloqué deux crans sous le maximum.', 'Il est au maximum.'],
          ['Alt+Tab pouvait le faire planter.', 'Il tourne dans une fenêtre sans bordure : Alt+Tab sans risque.'],
          ['Contours en escalier, textures floues.', 'Contours lissés, textures nettes, ombres, reflets et relief.'],
          ['Des saccades en cours de niveau.', 'Les textures sont chargées d’avance.'],
          ['Un texte minuscule sur les écrans d’aujourd’hui.', 'Redessiné à la taille de l’image, taille au choix.']
        ],
        [
          ['Une image toujours en 4:3, même sur un écran large.', 'L’image prend le format et la définition de votre écran.'],
          ['Des textes et des icônes étirés quand on élargit l’image.', 'Ils gardent leurs proportions.'],
          ['Difficile à lancer sur un Windows récent.', 'Il démarre sous Windows 10 et 11.'],
          ['Quelques langues seulement sur chaque disque.', 'Onze langues au choix. En tchèque, seuls les textes sont traduits.']
        ],
        [
          ['Son affichage d’origine passe mal sur les cartes graphiques actuelles.', 'Il est traduit pour les PC d’aujourd’hui.'],
          ['Une image en 4:3.', 'En 16:9 et en 1920×1080, vidéos d’introduction comprises.'],
          ['Au-delà de 60 images/s, le jeu se dérègle.', 'Il est tenu à 60, image synchronisée avec l’écran.'],
          ['Contours en escalier, textures floues au loin.', 'Contours lissés, textures nettes jusqu’au fond du décor.']
        ],
        [
          ['Sur un écran large, la brume de la Forêt interdite, du lac, du labyrinthe et du cimetière faisait planter le jeu.', 'La brume s’affiche, sans plantage.'],
          ['Environ un démarrage sur dix, plantage juste après le « Oui » de la sauvegarde.', 'Corrigé : la partie continue.'],
          ['En 4:3, bridé à 60 images/s.', 'En 16:9 ou tout autre format, jusqu’à 144 images/s.'],
          ['Alt+Tab figeait le jeu, et au retour le clavier restait mort jusqu’à 30 secondes.', 'Le jeu continue ; clavier et souris répondent dès le retour.'],
          ['Les manettes PlayStation 4 et 5 étaient ignorées.', 'Reconnues, stick droit compris.'],
          ['Des touches pensées pour un clavier anglais.', 'Toutes se changent depuis le launcher, ZQSD prêt.']
        ],
        [
          ['Bloqué à 30 images/s.', 'Jusqu’à 144 images/s, sans à-coups.'],
          ['Il démarrait en qualité de textures réduite, sans le dire.', 'Qualité maximale dès le premier lancement.'],
          ['Avec une mise à l’échelle Windows (125 %…), la fenêtre dépassait de l’écran.', 'Elle est à la bonne taille.'],
          ['Alt+Tab figeait le jeu.', 'Le jeu continue ; clavier et souris répondent dès le retour.'],
          ['La manette demandait un composant DirectX de 2010, et seulement une manette Xbox.', 'Rien à installer, et les manettes PlayStation 4 et 5 sont reconnues, barre lumineuse aux couleurs de votre maison.'],
          ['De la pierre et de l’herbe jaunies, des textures qui scintillent au loin.', 'Couleurs revues, lointain net et stable.']
        ],
        [
          ['Bloqué à 30 images/s.', 'Jusqu’à 144 images/s, sans à-coups.'],
          ['En Belgique, en Suisse ou au Canada, il démarrait en anglais.', 'Il s’ouvre dans votre langue.'],
          ['Il démarrait en qualité de textures réduite, sans le dire.', 'Qualité maximale dès le premier lancement.'],
          ['Avec une mise à l’échelle Windows (125 %…), la fenêtre dépassait de l’écran.', 'Elle est à la bonne taille.'],
          ['Alt+Tab figeait le jeu.', 'Le jeu continue ; clavier et souris répondent dès le retour.'],
          ['La manette demandait un composant DirectX de 2010, et seulement une manette Xbox.', 'Rien à installer, et les manettes PlayStation 4 et 5 sont reconnues, barre lumineuse aux couleurs de votre maison.'],
          ['Une brume vert menthe à la place du ciel.', 'Un ciel bleu, ou qui suit l’heure de votre ordinateur, de l’aube à la nuit.']
        ],
        [
          ['Il ne démarre que rangé dans un dossier précis, et se ferme sans un mot sinon.', 'Accio l’installe au bon endroit.'],
          ['Bloqué à 30 images/s, avec un cœur du processeur à fond même dans les menus.', '60 images/s, processeur au repos, cinématiques à la bonne vitesse.'],
          ['La souris changeait de vitesse avec la cadence.', 'Elle garde toujours la même.'],
          ['Avec une mise à l’échelle Windows, la fenêtre dépassait de l’écran.', 'Elle prend l’écran, sans passer sous la barre des tâches.'],
          ['Alt+Tab figeait le jeu et retenait le pointeur.', 'Le jeu continue, et le pointeur est libre sur les autres fenêtres.'],
          ['Les manettes PlayStation 4 et 5 étaient ignorées.', 'Reconnues, barre lumineuse aux couleurs de votre maison.']
        ],
        [
          ['Il ne démarre que rangé dans un dossier précis, et se ferme sans un mot sinon.', 'Accio l’installe au bon endroit.'],
          ['Des plantages pendant les cinématiques.', 'Corrigés.'],
          ['Aucun moyen simple de changer de langue.', 'Elle se choisit dans le launcher, parmi les sept du jeu.'],
          ['La souris changeait de vitesse avec la cadence.', 'Elle garde toujours la même.'],
          ['Avec une mise à l’échelle Windows, la fenêtre dépassait de l’écran.', 'Elle prend l’écran, sans passer sous la barre des tâches.'],
          ['Alt+Tab figeait le jeu, et les manettes PlayStation étaient ignorées.', 'Le jeu continue, le pointeur est libre, et les manettes PlayStation 4 et 5 sont reconnues.']
        ]
      ]
    },
    en: {
      titre: 'What Accio fixes',
      jeux: [
        [
          ['Made for the square screens of twenty years ago.', 'Widescreen at 1920×1080, with menus scaled up so they stay readable.'],
          ['Alt+Tab could crash it.', 'It runs in a borderless window, so Alt+Tab is safe.'],
          ['Jagged edges and blurry textures.', 'Smooth edges, sharp textures, richer shadows and reflections.'],
          ['The video menu offered two display modes the game doesn’t ship with, and picking one stopped it from starting again.', 'Removed, and the display settings are put right at every launch.'],
          ['Stutters in the middle of a level.', 'Textures are loaded ahead of time.'],
          ['A save menu with no pictures.', 'Every save has its thumbnail.'],
          ['Tiny text on today’s screens.', 'Redrawn to fit the picture, size of your choice.']
        ],
        [
          ['Shipped at 640×480 in 16-bit colour.', 'Starts at 1920×1080, widescreen, in 32-bit colour, with larger menus.'],
          ['Its default display setting pointed to files that weren’t there.', 'Fixed, and put right at every launch.'],
          ['Object detail was stuck two notches below the maximum.', 'It’s at the maximum.'],
          ['Alt+Tab could crash it.', 'It runs in a borderless window, so Alt+Tab is safe.'],
          ['Jagged edges and blurry textures.', 'Smooth edges, sharp textures, shadows, reflections and surface detail.'],
          ['Stutters in the middle of a level.', 'Textures are loaded ahead of time.'],
          ['Tiny text on today’s screens.', 'Redrawn to fit the picture, size of your choice.']
        ],
        [
          ['Always 4:3, even on a wide screen.', 'The picture takes the shape and resolution of your screen.'],
          ['Text and icons stretched when the picture is widened.', 'They keep their proportions.'],
          ['Hard to get running on a recent Windows.', 'It starts on Windows 10 and 11.'],
          ['Only a few languages on each disc.', 'Eleven languages to choose from. In Czech, only the text is translated.']
        ],
        [
          ['Its original display code struggles on today’s graphics cards.', 'It’s translated for modern PCs.'],
          ['A 4:3 picture.', 'Widescreen at 1920×1080, intro videos included.'],
          ['Above 60 frames per second, the game goes haywire.', 'It’s held at 60, in sync with your screen.'],
          ['Jagged edges, blurry textures in the distance.', 'Smooth edges and sharp textures all the way to the horizon.']
        ],
        [
          ['On a wide screen, the mist in the Forbidden Forest, the lake, the maze and the graveyard crashed the game.', 'The mist is drawn, with no crash.'],
          ['About one start in ten, a crash right after saying “Yes” to saving.', 'Fixed: the game carries on.'],
          ['4:3 only, capped at 60 frames per second.', 'Widescreen or any other format, up to 144 frames per second.'],
          ['Alt+Tab froze the game, and back in it the keyboard stayed dead for up to 30 seconds.', 'The game keeps running; keyboard and mouse respond the moment you’re back.'],
          ['PlayStation 4 and 5 controllers were ignored.', 'Recognised, right stick included.'],
          ['Controls designed for an English keyboard.', 'Every key can be changed from the launcher, with an AZERTY layout ready to go.']
        ],
        [
          ['Locked to 30 frames per second.', 'Up to 144 frames per second, without stutter.'],
          ['It started on reduced texture quality, without telling you.', 'Top quality from the very first launch.'],
          ['With Windows display scaling (125 %…), the window ran off the screen.', 'It’s the right size.'],
          ['Alt+Tab froze the game.', 'The game keeps running; keyboard and mouse respond the moment you’re back.'],
          ['Controllers needed a DirectX component from 2010, and only Xbox pads worked.', 'Nothing to install, and PlayStation 4 and 5 controllers are recognised, light bar in your house colours.'],
          ['Yellowed stone and grass, textures flickering in the distance.', 'Reworked colours, a sharp and steady distance.']
        ],
        [
          ['Locked to 30 frames per second.', 'Up to 144 frames per second, without stutter.'],
          ['In Belgium, Switzerland or Canada, it started in English.', 'It opens in your language.'],
          ['It started on reduced texture quality, without telling you.', 'Top quality from the very first launch.'],
          ['With Windows display scaling (125 %…), the window ran off the screen.', 'It’s the right size.'],
          ['Alt+Tab froze the game.', 'The game keeps running; keyboard and mouse respond the moment you’re back.'],
          ['Controllers needed a DirectX component from 2010, and only Xbox pads worked.', 'Nothing to install, and PlayStation 4 and 5 controllers are recognised, light bar in your house colours.'],
          ['A mint-green haze instead of a sky.', 'A blue sky, or one that follows your computer’s clock, from dawn to night.']
        ],
        [
          ['It only starts from one particular folder, and quits without a word otherwise.', 'Accio installs it in the right place.'],
          ['Locked to 30 frames per second, with one processor core flat out even in the menus.', '60 frames per second, an idle processor, cutscenes at the right speed.'],
          ['The mouse changed speed with the frame rate.', 'It always keeps the same speed.'],
          ['With Windows display scaling, the window ran off the screen.', 'It fills the screen without going under the taskbar.'],
          ['Alt+Tab froze the game and held on to the pointer.', 'The game keeps running, and the pointer is free on other windows.'],
          ['PlayStation 4 and 5 controllers were ignored.', 'Recognised, light bar in your house colours.']
        ],
        [
          ['It only starts from one particular folder, and quits without a word otherwise.', 'Accio installs it in the right place.'],
          ['Crashes during cutscenes.', 'Fixed.'],
          ['No simple way to change the language.', 'Pick it in the launcher, from the game’s seven.'],
          ['The mouse changed speed with the frame rate.', 'It always keeps the same speed.'],
          ['With Windows display scaling, the window ran off the screen.', 'It fills the screen without going under the taskbar.'],
          ['Alt+Tab froze the game, and PlayStation controllers were ignored.', 'The game keeps running, the pointer is free, and PlayStation 4 and 5 controllers are recognised.']
        ]
      ]
    },
    es: {
      titre: 'Lo que arregla Accio',
      jeux: [
        [
          ['Pensado para las pantallas cuadradas de hace veinte años.', 'En panorámico y a 1920×1080, con menús más grandes para que se lean bien.'],
          ['Alt+Tab podía hacer que se cerrara.', 'Funciona en una ventana sin bordes: Alt+Tab sin riesgo.'],
          ['Bordes dentados y texturas borrosas.', 'Bordes suavizados, texturas nítidas, sombras y reflejos más ricos.'],
          ['El menú de vídeo ofrecía dos modos de imagen que el juego no trae, y elegir uno impedía volver a arrancarlo.', 'Eliminados, y la imagen se pone en orden en cada arranque.'],
          ['Tirones en mitad de un nivel.', 'Las texturas se cargan por adelantado.'],
          ['Un menú de partidas guardadas sin imágenes.', 'Cada partida tiene su miniatura.'],
          ['Un texto diminuto en las pantallas de hoy.', 'Redibujado al tamaño de la imagen, tamaño a elegir.']
        ],
        [
          ['Venía a 640×480 y en 16 bits.', 'Arranca a 1920×1080, en panorámico y con color de 32 bits, con menús más grandes.'],
          ['Su modo de imagen por defecto apuntaba a archivos que no estaban.', 'Corregido, y puesto en orden en cada arranque.'],
          ['El detalle de los objetos estaba bloqueado dos niveles por debajo del máximo.', 'Está al máximo.'],
          ['Alt+Tab podía hacer que se cerrara.', 'Funciona en una ventana sin bordes: Alt+Tab sin riesgo.'],
          ['Bordes dentados y texturas borrosas.', 'Bordes suavizados, texturas nítidas, sombras, reflejos y relieve.'],
          ['Tirones en mitad de un nivel.', 'Las texturas se cargan por adelantado.'],
          ['Un texto diminuto en las pantallas de hoy.', 'Redibujado al tamaño de la imagen, tamaño a elegir.']
        ],
        [
          ['Siempre en 4:3, incluso en una pantalla ancha.', 'La imagen toma el formato y la resolución de tu pantalla.'],
          ['Textos e iconos estirados al ensanchar la imagen.', 'Mantienen sus proporciones.'],
          ['Difícil de abrir en un Windows reciente.', 'Arranca en Windows 10 y 11.'],
          ['Solo unos pocos idiomas en cada disco.', 'Once idiomas a elegir. En checo solo están traducidos los textos.']
        ],
        [
          ['Su imagen original funciona mal con las tarjetas gráficas actuales.', 'Está adaptada a los PC de hoy.'],
          ['Una imagen en 4:3.', 'En panorámico y a 1920×1080, vídeos de introducción incluidos.'],
          ['Por encima de 60 imágenes por segundo, el juego se descontrola.', 'Se mantiene a 60, sincronizado con la pantalla.'],
          ['Bordes dentados y texturas borrosas a lo lejos.', 'Bordes suavizados y texturas nítidas hasta el horizonte.']
        ],
        [
          ['En una pantalla ancha, la niebla del Bosque Prohibido, el lago, el laberinto y el cementerio cerraba el juego.', 'La niebla se ve, sin cierres.'],
          ['Más o menos uno de cada diez arranques, se cerraba justo después del «Sí» al guardar.', 'Corregido: la partida sigue.'],
          ['En 4:3 y limitado a 60 imágenes por segundo.', 'En panorámico o cualquier otro formato, hasta 144 imágenes por segundo.'],
          ['Alt+Tab congelaba el juego, y al volver el teclado no respondía hasta 30 segundos.', 'El juego sigue; teclado y ratón responden en cuanto vuelves.'],
          ['Los mandos de PlayStation 4 y 5 no funcionaban.', 'Reconocidos, con el stick derecho.'],
          ['Controles pensados para un teclado inglés.', 'Todas las teclas se cambian desde el launcher.']
        ],
        [
          ['Bloqueado a 30 imágenes por segundo.', 'Hasta 144 imágenes por segundo, sin tirones.'],
          ['Arrancaba con la calidad de texturas reducida, sin avisar.', 'Calidad máxima desde el primer arranque.'],
          ['Con el escalado de pantalla de Windows (125 %…), la ventana se salía de la pantalla.', 'Tiene el tamaño correcto.'],
          ['Alt+Tab congelaba el juego.', 'El juego sigue; teclado y ratón responden en cuanto vuelves.'],
          ['El mando necesitaba un componente de DirectX de 2010, y solo funcionaba uno de Xbox.', 'Nada que instalar, y los mandos de PlayStation 4 y 5 se reconocen, con la barra de luz en los colores de tu casa.'],
          ['Piedra y hierba amarillentas, texturas que parpadean a lo lejos.', 'Colores revisados, lejanía nítida y estable.']
        ],
        [
          ['Bloqueado a 30 imágenes por segundo.', 'Hasta 144 imágenes por segundo, sin tirones.'],
          ['Con un Windows en español de España, arrancaba en inglés.', 'Se abre en tu idioma.'],
          ['Arrancaba con la calidad de texturas reducida, sin avisar.', 'Calidad máxima desde el primer arranque.'],
          ['Con el escalado de pantalla de Windows (125 %…), la ventana se salía de la pantalla.', 'Tiene el tamaño correcto.'],
          ['Alt+Tab congelaba el juego.', 'El juego sigue; teclado y ratón responden en cuanto vuelves.'],
          ['El mando necesitaba un componente de DirectX de 2010, y solo funcionaba uno de Xbox.', 'Nada que instalar, y los mandos de PlayStation 4 y 5 se reconocen, con la barra de luz en los colores de tu casa.'],
          ['Una bruma verde menta en lugar del cielo.', 'Un cielo azul, o uno que sigue la hora de tu ordenador, del amanecer a la noche.']
        ],
        [
          ['Solo arranca desde una carpeta concreta, y si no, se cierra sin decir nada.', 'Accio lo instala en el sitio correcto.'],
          ['Bloqueado a 30 imágenes por segundo, con un núcleo del procesador al máximo incluso en los menús.', '60 imágenes por segundo, procesador en reposo, cinemáticas a la velocidad correcta.'],
          ['El ratón cambiaba de velocidad según la fluidez.', 'Siempre mantiene la misma.'],
          ['Con el escalado de pantalla de Windows, la ventana se salía de la pantalla.', 'Ocupa la pantalla sin meterse bajo la barra de tareas.'],
          ['Alt+Tab congelaba el juego y retenía el puntero.', 'El juego sigue, y el puntero queda libre en las demás ventanas.'],
          ['Los mandos de PlayStation 4 y 5 no funcionaban.', 'Reconocidos, con la barra de luz en los colores de tu casa.']
        ],
        [
          ['Solo arranca desde una carpeta concreta, y si no, se cierra sin decir nada.', 'Accio lo instala en el sitio correcto.'],
          ['Cierres durante las cinemáticas.', 'Corregidos.'],
          ['Ninguna forma sencilla de cambiar el idioma.', 'Se elige en el launcher, entre los siete del juego.'],
          ['El ratón cambiaba de velocidad según la fluidez.', 'Siempre mantiene la misma.'],
          ['Con el escalado de pantalla de Windows, la ventana se salía de la pantalla.', 'Ocupa la pantalla sin meterse bajo la barra de tareas.'],
          ['Alt+Tab congelaba el juego, y los mandos de PlayStation no funcionaban.', 'El juego sigue, el puntero queda libre, y los mandos de PlayStation 4 y 5 se reconocen.']
        ]
      ]
    }
  };

  // Remplit la liste d'une fiche ouverte. textContent seulement : jamais de
  // HTML construit à partir de ces textes.
  function fillFixes(el, lang, idx) {
    var fx = gameFixes[lang] || gameFixes.fr;
    el.querySelector('.gcard-detail-fixes-title').textContent = fx.titre;
    var list = el.querySelector('.gcard-detail-fixes-list');
    list.textContent = '';
    fx.jeux[idx].forEach(function (paire) {
      var li = document.createElement('li');
      var avant = document.createElement('span');
      avant.className = 'fix-avant';
      avant.textContent = paire[0];
      var apres = document.createElement('span');
      apres.className = 'fix-apres';
      apres.textContent = paire[1];
      li.appendChild(avant);
      li.appendChild(apres);
      list.appendChild(li);
    });
  }

  var gcardGrid = document.getElementById('gcard-grid');
  var gcards = document.querySelectorAll('.gcard');
  var detailTpl = document.getElementById('gcard-detail-tpl');
  var activeGame = -1;
  var activeDetail = null;

  function closeGame() {
    if (activeDetail) { activeDetail.remove(); activeDetail = null; }
    gcards.forEach(function (c) { c.classList.remove('active'); });
    activeGame = -1;
  }

  function openGame(idx) {
    if (activeGame === idx) { closeGame(); return; }
    closeGame();
    activeGame = idx;
    var lang = (typeof currentLang !== 'undefined') ? currentLang : 'fr';
    var data = (gameDescs[lang] || gameDescs.fr)[idx];
    var card = gcards[idx];
    card.classList.add('active');

    // Clone template
    var frag = detailTpl.content.cloneNode(true);
    var el = frag.querySelector('.gcard-detail');
    el.querySelector('.gcard-detail-year').textContent = data.y;
    el.querySelector('.gcard-detail-title').textContent = data.t;
    el.querySelector('.gcard-detail-text').textContent = data.d;
    fillFixes(el, lang, idx);
    el.querySelector('.gcard-detail-bg').style.backgroundImage = 'url(' + bgMap[idx] + ')';
    el.querySelector('.gcard-detail-close').addEventListener('click', closeGame);
    applyAttrs(el, lang);

    // Position arrow under the active card
    var gridRect = gcardGrid.getBoundingClientRect();
    var cardRect = card.getBoundingClientRect();
    var arrowLeft = cardRect.left - gridRect.left + cardRect.width / 2 - 8;
    el.querySelector('.gcard-detail-arrow').style.left = arrowLeft + 'px';

    // Insert after the last card in this row
    // 5 + 4 sur grand écran, 3 × 3 sur téléphone : même rangée = même hauteur.
    var rowEnd = idx;
    while (gcards[rowEnd + 1] && gcards[rowEnd + 1].offsetTop === card.offsetTop) rowEnd++;
    var afterCard = gcards[rowEnd];
    afterCard.insertAdjacentElement('afterend', el);
    activeDetail = el;

    setTimeout(function () {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);
  }

  gcards.forEach(function (card) {
    card.addEventListener('click', function () {
      openGame(parseInt(card.getAttribute('data-game'), 10));
    });
  });

  /* --- GitHub data --- */
  var dlEl = document.getElementById('dl-count');
  var verEl = document.getElementById('version');
  var buildEl = document.getElementById('dl-build');
  var latestTag = '';

  // Version et poids reels sous le bouton. Sans reponse de l'API, la ligne garde
  // son texte de repli ecrit dans le HTML : elle ne doit jamais rester vide.
  var RELEASES_URL = 'https://github.com/ludvdber/AccioLauncher/releases/latest';
  var buildWords = {
    fr: { oss: 'Gratuit et open-source', notes: 'Notes de version' },
    en: { oss: 'Free and open source', notes: 'Release notes' },
    es: { oss: 'Gratis y de código abierto', notes: 'Notas de la versión' }
  };
  // Le numero de version est lui-meme le lien vers le changelog. Tant que l'API
  // n'a pas repondu, le lien garde son libelle : le changelog reste joignable.
  function renderBuild() {
    if (!buildEl) return;
    var w = buildWords[currentLang] || buildWords.fr;
    var label = latestTag ? 'Version ' + latestTag.replace(/^v/, '') : w.notes;
    var parts = ['<a href="' + RELEASES_URL + '" target="_blank" rel="noopener" title="' +
                 w.notes + '">' + label + '</a>'];
    parts.push(w.oss);
    buildEl.innerHTML = parts.join('<span class="hero-sep">·</span>');
  }
  fetch('https://api.github.com/repos/ludvdber/AccioLauncher/releases?per_page=100')
    .then(function (r) { if (!r.ok) throw r; return r.json(); })
    .then(function (rel) {
      var t = 0;
      // Seuls les deux fichiers du launcher comptent (Windows et Linux) : les
      // signatures publiees a cote servent a verifier, pas a jouer.
      rel.forEach(function (r) {
        r.assets.forEach(function (a) { if (/\.(exe|AppImage)$/.test(a.name)) t += a.download_count; });
      });
      if (dlEl) animateCount(dlEl, t);
      var latest = rel.find(function (r) { return !r.prerelease; }) || rel[0];
      if (latest) {
        latestTag = latest.tag_name || '';
        renderBuild();
        // Les donnees structurees annoncaient une version figee dans le HTML :
        // elle vient maintenant du meme tag que le reste.
        var ld = document.getElementById('ld-app');
        if (ld && latestTag) {
          try {
            var data = JSON.parse(ld.textContent);
            data.softwareVersion = latestTag.replace(/^v/, '');
            ld.textContent = JSON.stringify(data, null, 2);
          } catch (e) {}
        }
      }
      if (latest && verEl) {
        var vTxt = 'Accio Launcher ' + latest.tag_name;
        if (latest.published_at) {
          var d = new Date(latest.published_at);
          var monthNames = {
            fr: ['jan.','fév.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'],
            en: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
            es: ['ene.','feb.','mar.','abr.','may.','jun.','jul.','ago.','sept.','oct.','nov.','dic.']
          };
          var months = monthNames[currentLang] || monthNames.fr;
          vTxt += ' — ' + d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
        }
        verEl.textContent = vTxt;
      }
    })
    .catch(function () {});

  /* --- Apres un clic sur Telecharger ---
     Le fichier part de GitHub sans rien changer a la page : on confirme que
     c'est parti, on souhaite bon jeu, et on glisse l'etoile en seconde ligne.
     Le bouton de la barre de navigation n'y a pas droit : c'est un raccourci,
     et le bloc s'afficherait loin de l'endroit ou le visiteur regarde. */
  var thanks = document.getElementById('dl-thanks');
  var thanksLinux = thanks && thanks.querySelector('.dl-thanks-linux');
  if (thanks) {
    document.querySelectorAll('a.cta[href*="releases/latest/download/"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        (btn.closest('.dl-choice') || btn).insertAdjacentElement('afterend', thanks);
        if (thanksLinux) thanksLinux.hidden = btn.getAttribute('data-os') !== 'linux';
        thanks.hidden = false;
      });
    });
  }

  /* --- Discord : nombre de membres, en direct ---
     L'API publique des invitations repond sans cle et autorise l'appel depuis le
     navigateur. Si elle ne repond pas, la ligne reste masquee : pas de trou. */
  var liveEl = document.getElementById('community-live');
  var dMembers = 0, dOnline = 0;

  function renderDiscord() {
    if (!liveEl || !dMembers) return;
    if (currentLang === 'en') {
      liveEl.innerHTML = '<b>' + dMembers + '</b> members on Discord, <b>' + dOnline + '</b> of them online right now.';
    } else if (currentLang === 'es') {
      liveEl.innerHTML = '<b>' + dMembers + '</b> miembros en Discord, <b>' + dOnline + '</b> conectados ahora mismo.';
    } else {
      liveEl.innerHTML = 'Le Discord compte <b>' + dMembers + '</b> membres, dont <b>' + dOnline + '</b> en ligne en ce moment.';
    }
    liveEl.hidden = false;
  }

  if (liveEl) {
    fetch('https://discord.com/api/v10/invites/TNwDQd7KGe?with_counts=true')
      .then(function (r) { if (!r.ok) throw r; return r.json(); })
      .then(function (d) {
        dMembers = d.approximate_member_count || 0;
        dOnline = d.approximate_presence_count || 0;
        renderDiscord();
      })
      .catch(function () {});
  }

  /* --- Comparison slider --- */
  var slider = document.getElementById('slider');
  var handle = document.getElementById('slider-handle');
  var after = document.getElementById('slider-after');
  if (slider && handle && after) {
    var dragging = false;
    var pct = 50;
    function set(val) {
      pct = Math.max(0, Math.min(100, val));
      after.style.clipPath = 'inset(0 0 0 ' + pct + '%)';
      handle.style.left = pct + '%';
      slider.setAttribute('aria-valuenow', Math.round(pct));
    }
    function fromX(cx) { var r = slider.getBoundingClientRect(); set(((cx - r.left) / r.width) * 100); }

    var sliderHint = document.getElementById('slider-hint');
    function hideHint() { if (sliderHint) sliderHint.classList.add('hidden'); }
    slider.addEventListener('mousedown', function (e) { dragging = true; fromX(e.clientX); hideHint(); });
    addEventListener('mousemove', function (e) { if (dragging) { e.preventDefault(); fromX(e.clientX); } });
    addEventListener('mouseup', function () { dragging = false; });
    slider.addEventListener('touchstart', function (e) { dragging = true; fromX(e.touches[0].clientX); hideHint(); }, { passive: true });
    slider.addEventListener('touchmove', function (e) { if (dragging) { e.preventDefault(); fromX(e.touches[0].clientX); } }, { passive: false });
    slider.addEventListener('touchend', function () { dragging = false; });

    // Keyboard support
    slider.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); set(pct - 2); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); set(pct + 2); }
    });
  }

  /* --- Animated count (triggered when visible) --- */
  function animateCount(el, target) {
    if (!el || target === 0) { if (el) el.textContent = '0'; return; }
    function run() {
      var dur = 1400, start = performance.now();
      (function step(now) {
        var p = Math.min((now - start) / dur, 1);
        el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target).toLocaleString();
        if (p < 1) requestAnimationFrame(step);
      })(performance.now());
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { run(); io.disconnect(); }
      }, { threshold: 0.5 });
      io.observe(el);
    } else { run(); }
  }

  /* --- Typing animation on hero subtitle --- */
  var typed = document.getElementById('hero-typed');
  var frPhrase = 'Revivez les 9 jeux Harry Potter PC avec des graphismes modernes.';
  var phrase = frPhrase;
  var typedLang = 'fr';
  var ti = 0, typeRun = 0;
  // Chaque frappe porte un jeton : changer de langue en cours de route annule
  // la precedente au lieu de melanger deux phrases dans le meme element.
  function typeNext(run) {
    if (run !== typeRun || !typed) return;
    if (ti < phrase.length) {
      typed.textContent += phrase[ti];
      ti++;
      setTimeout(function () { typeNext(run); }, 35 + Math.random() * 25);
    } else {
      typed.classList.add('typed-done');
    }
  }
  function startTyping(delay) {
    typeRun++;
    var run = typeRun;
    ti = 0;
    typed.textContent = '';
    typed.classList.remove('typed-done');
    setTimeout(function () { typeNext(run); }, delay);
  }
  if (typed) {
    if (reduced) {
      typed.classList.add('typed-done');
    } else {
      startTyping(800);
    }
  }

  /* --- Back to top --- */
  var btt = document.getElementById('btt');
  if (btt) {
    addEventListener('scroll', function () {
      btt.classList.toggle('visible', scrollY > innerHeight);
    });
    btt.addEventListener('click', function () {
      scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* --- Hero dimming on scroll --- */
  var heroFade = document.querySelector('.hero-fade');
  if (heroFade && !reduced) {
    addEventListener('scroll', function () {
      var ratio = Math.min(scrollY / (innerHeight * 0.7), 1);
      // Les valeurs de depart doivent etre celles du CSS : sinon le hero
      // s'assombrit d'un coup au premier pixel de defilement, et n'y revient
      // jamais puisque ce style en ligne l'emporte ensuite sur la feuille.
      heroFade.style.background =
        'radial-gradient(ellipse at center, rgba(6,6,17,' + (0.12 + ratio * 0.68) + ') 0%, rgba(6,6,17,1) ' + (92 - ratio * 37) + '%),' +
        'linear-gradient(180deg, rgba(6,6,17,' + (0.06 + ratio * 0.64) + ') 0%, rgba(6,6,17,' + (0.22 + ratio * 0.68) + ') 50%, rgba(6,6,17,1) 100%)';
    });
  }

  /* --- Image paths carried by the tabs --- */
  // Les onglets portent le chemin de leurs images dans un attribut data-*. On
  // n'accepte qu'un .jpg du dossier assets/ : toute autre valeur est ignorée au
  // lieu d'aboutir dans un src. Les tests vérifient que le HTML respecte ce filtre.
  function localImage(el, attr) {
    var path = el.getAttribute(attr);
    if (/^assets\/[a-z0-9\/-]+\.jpg$/.test(path)) return path;
    return null;
  }

  // Les captures du launcher existent en francais et en anglais : l'espagnol
  // montre l'anglais, faute de mieux, et un onglet sans version anglaise garde
  // le francais.
  function previewSrc(tab) {
    var en = currentLang !== 'fr' ? localImage(tab, 'data-src-en') : null;
    return en || localImage(tab, 'data-src');
  }
  function refreshPreview() {
    var tab = document.querySelector('.preview-tab.active');
    var img = document.getElementById('preview-img');
    if (!tab || !img) return;
    var src = previewSrc(tab);
    if (src && img.getAttribute('src') !== src) img.src = src;
  }

  /* --- Avant/apres : le jeu, puis la scene ---
     Un bouton court par jeu ; sous eux, le titre du jeu et ses scenes.
     Un jeu qui n'a qu'une scene l'affiche quand meme : c'est sa legende. */
  var tabs = document.querySelectorAll('.compare-tab');
  var gameBtns = document.querySelectorAll('.compare-game');
  var gameTitles = document.querySelectorAll('.compare-title');
  var imgBefore = document.getElementById('img-before');
  var imgAfter = document.getElementById('img-after');

  function showScene(tab) {
    var srcBefore = localImage(tab, 'data-before');
    var srcAfter = localImage(tab, 'data-after');
    if (!srcBefore || !srcAfter) return;
    tabs.forEach(function (t) { t.classList.toggle('active', t === tab); });
    // Placeholders tant que les images arrivent
    document.querySelectorAll('.slider-placeholder').forEach(function (p) { p.style.display = ''; });
    [imgBefore, imgAfter].forEach(function (img) {
      var ph = img.parentElement.querySelector('.slider-placeholder');
      img.onload = function () { if (ph) ph.style.display = 'none'; };
    });
    imgBefore.src = srcBefore;
    imgAfter.src = srcAfter;
    [imgBefore, imgAfter].forEach(function (img) {
      if (img.complete) { var ph = img.parentElement.querySelector('.slider-placeholder'); if (ph) ph.style.display = 'none'; }
    });
    // Curseur remis au milieu
    if (after && handle) {
      after.style.clipPath = 'inset(0 0 0 50%)';
      handle.style.left = '50%';
      pct = 50;
    }
  }

  function showGame(n) {
    gameBtns.forEach(function (b) {
      var on = b.getAttribute('data-game') === n;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    gameTitles.forEach(function (t) { t.hidden = t.getAttribute('data-game') !== n; });
    var first = null;
    tabs.forEach(function (t) {
      var mine = t.getAttribute('data-game') === n;
      t.hidden = !mine;
      if (mine && !first) first = t;
    });
    if (first) showScene(first);
  }

  if (tabs.length && imgBefore && imgAfter) {
    gameBtns.forEach(function (b) {
      b.addEventListener('click', function () { showGame(b.getAttribute('data-game')); });
    });
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { showScene(tab); });
    });
  }

  /* --- Scroll reveal --- */
  var reveals = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduced) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('shown'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.1 });
    reveals.forEach(function (el) { obs.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('shown'); });
  }

  /* --- Smooth scroll (+ close mobile nav) --- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var t = document.querySelector(this.getAttribute('href'));
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth' }); }
    });
  });

  /* --- Preview tab switcher --- */
  var previewTabs = document.querySelectorAll('.preview-tab');
  var previewImg = document.getElementById('preview-img');
  if (previewTabs.length && previewImg) {
    previewTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var newSrc = previewSrc(tab);
        if (!newSrc) return;
        previewTabs.forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        previewImg.style.opacity = '0';
        setTimeout(function () {
          previewImg.onload = function () { previewImg.style.opacity = '1'; };
          previewImg.src = newSrc;
          // La description suit l'onglet, y compris apres un changement de langue
          previewImg.setAttribute('data-i18n-alt', tab.getAttribute('data-i18n-desc'));
          previewImg.alt = tab.getAttribute('data-desc') || previewImg.alt;
          // Fallback if cached (onload already fired)
          if (previewImg.complete) previewImg.style.opacity = '1';
        }, 200);
      });
    });
    previewImg.style.transition = 'opacity 0.3s';
  }


  /* --- Easter egg: type "marauder" anywhere --- */
  var eeBuffer = '';
  var eeTarget = 'marauder';
  var eeMsg = document.getElementById('ee-msg');
  if (eeMsg) {
    document.addEventListener('keydown', function (e) {
      if (e.key.length === 1) eeBuffer += e.key.toLowerCase();
      if (eeBuffer.length > eeTarget.length) eeBuffer = eeBuffer.slice(-eeTarget.length);
      if (eeBuffer === eeTarget) {
        eeMsg.classList.add('show');
        // Burst of gold particles
        if (c && c.width) {
          if (!running) { resize(); running = true; tick(); }
          for (var i = 0; i < 60; i++) {
            ps.push({
              x: c.width / 2 + (Math.random() - 0.5) * 600,
              y: c.height / 2 + (Math.random() - 0.5) * 400,
              r: Math.random() * 3.5 + 1,
              s: Math.random() * 2 + 0.8,
              osc: Math.random() * 4,
              os: Math.random() * 0.03,
              ph: Math.random() * 6.28,
              col: 'rgba(242,215,117,' + (Math.random() * 0.7 + 0.3) + ')'
            });
          }
        }
        setTimeout(function () { eeMsg.classList.remove('show'); eeBuffer = ''; }, 4000);
      }
    });
  }

  /* --- Hide placeholders on image load --- */
  document.querySelectorAll('.slider-before img, .slider-after img').forEach(function (img) {
    function h() { var p = img.parentElement.querySelector('.slider-placeholder'); if (p) p.style.display = 'none'; }
    if (img.complete && img.naturalWidth > 0) h(); else img.addEventListener('load', h);
  });

  /* --- i18n (FR/EN toggle) --- */
  var i18n = {
    en: {
      nav_games: 'Games', nav_compare: 'Before/After', nav_community: 'Community', nav_dl: 'Download',
      hero_cta: 'Download for Windows', hero_downloads: 'downloads', hero_own: 'The games remain the property of Warner Bros. and Electronic Arts: to play them legally, you must own an original copy (CD, DVD or digital purchase).',
      hero_typed: 'Relive all 9 Harry Potter PC games with modern graphics.',
      hero_warn_q: 'Windows will show a warning the first time you run it — that’s normal.',
      hero_warn_a: 'The launcher is free and isn’t signed with a paid certificate, so Windows shows “Windows protected your PC”. Click <em>More info</em>, then <em>Run anyway</em>.',
      games_heading: 'The Games', games_sub: 'Released between 2001 and 2011. All nine are playable in the launcher, including Quidditch World Cup.', games_cta: 'Download for Windows',
      game1_title: "Philosopher’s Stone",
      game2_title: 'Chamber of Secrets',
      game3_title: 'Prisoner of Azkaban',
      game4_title: 'Goblet of Fire',
      game5_title: 'Order of the Phoenix',
      game6_title: 'Half-Blood Prince',
      game7_title: 'Deathly Hallows — 1',
      game8_title: 'Deathly Hallows — 2',
      gameq_title: 'Quidditch World Cup',
      preview_heading: 'The Launcher', preview_sub: 'Everything is set up from the very first launch. Pick a game and play.',
      preview_tab1: 'Catalogue', preview_tab2: 'Installed game', preview_tab3: 'Settings',
      preview_tab4: 'Collections', preview_tab5: 'Characters', preview_tab6: 'Folio',
      preview_tab7: 'Your copy', preview_tab8: 'Speedrun (beta)',
      pf1: 'Install from your disc, an ISO image or a game you already have installed',
      pf2: 'Three image quality levels',
      pf3: 'PlayStation controllers',
      pf4: 'One-click Resume',
      pf5: 'The games’ music and cutscenes',
      pf6: 'Folio, medals and 3D characters',
      compare_heading: 'Before / After', compare_sub: 'What the graphics upgrade changes, game by game.',
      ctab1: 'Hogwarts corridors', ctab2: 'Common room',
      ctab3: 'Library', ctab4: 'The castle',
      ctab5: 'The Burrow', ctab6: 'The grounds at night',
      ctab7: 'The torch-lit corridor', ctab8: 'The castle corridor', ctab9: 'The Forbidden Forest',
      ctab10: 'The wedding', ctab11: 'Gringotts',
      ctab12: 'The passing challenge', ctab13: 'The stadium',
      slider_hint: 'Drag to compare',
      compare_caption: 'Before: the game as it was on release. After: the same moment with Accio Launcher.',
      community_heading: 'Community',
      community_sub: 'Accio Launcher is shaped by the people who use it. Your bug reports get things fixed, and your screenshots show others what it can do.',
      ccard1_t: 'Report a bug',
      ccard1_d: 'Game won’t start? Download stuck? Something looks off? Open an issue on GitHub. It’s the fastest way to get it fixed — and it saves everyone else from running into the same problem.',
      ccard1_cta: 'Open an issue',
      ccard2_t: 'Share your screenshots',
      ccard2_d: 'A Hogwarts corridor in perfect light, a duel caught at just the right moment, the castle at sunset: post them in the #accio-medias channel on Discord, straight from the launcher’s gallery. The best ones will be featured on this site, credited to you. Posting there means you agree to it.',
      ccard4_t: 'Do you draw?',
      ccard4_d: 'Covers, trailers, wizard cards, loading screens: the launcher and the games are looking for artists. Every piece we use carries its author’s name.',
      ccard4_cta: 'See what we need',
      ccard3_t: 'Share an idea',
      ccard3_d: 'Missing a feature, or something that bugs you? Suggest it. The launcher is available in English, French and Spanish, and adding a language doesn’t take any code — just a translation file.',
      ccard3_cta: 'Suggest', ccard3_cta2: 'Help translate',
      faq_heading: 'FAQ',
      faq1_q: 'Is it legal?', faq1_a: 'Accio Launcher contains no game files. The archives it installs replace original discs that are damaged, lost or unreadable on a modern PC: they are meant for people who own an original copy of each game (CD, DVD or digital purchase). The games remain the property of Warner Bros. and Electronic Arts, and the project is affiliated with neither. A rights holder who asks for a file to be removed gets it removed within 48 hours.',
      faq11_q: 'I already own the games, can I use my copy?', faq11_a: 'Yes, you can start from your CD or DVD, an ISO image, an archive or a game that’s already installed.',
      faq2_q: 'Is it free?', faq2_a: 'Yes, completely. It’s open-source, with no ads and no tracking.',
      faq3_q: 'Is it safe?', faq3_a: 'The code is public on GitHub. Every download is verified as it comes in: if a file is damaged or tampered with along the way, it’s rejected. No account, no data collection, no ads.',
      faq4_q: 'What do the graphics look like?', faq4_a: 'The picture follows your screen’s resolution, up to 4K, with cleaner edges and reworked lighting, depending on the game. Three presets, from Light to Maximum, are one click away in the game’s settings. Everything comes pre-configured, so there’s nothing else to install.',
      faq5_q: 'Are all 9 games available?', faq5_a: 'Yes: the eight games based on the films, plus Quidditch World Cup since version 1.6.1.',
      faq6_q: 'Why does Windows show a warning?', faq6_a: 'That’s expected. The launcher is free, and a code-signing certificate costs several hundred euros a year, so Windows shows “Windows protected your PC”. Click <em>More info</em>, then <em>Run anyway</em>. The file comes straight from the project’s GitHub page — the same place as the source code.',
      faq7_q: 'Do I need to reinstall it for every update?', faq7_a: 'No. The launcher updates itself in one click, and your installed games stay put.',
      faq8_q: 'What do I need?', faq8_a: 'Windows 10 or 11, or Linux, 8 GB of RAM and a graphics card with 2 GB of video memory. Make sure you have room for the biggest game — the launcher checks your free space and warns you before downloading.',
      faq9_q: 'What about Linux or Steam Deck?', faq9_a: 'Yes: Steam Deck, Bazzite, Fedora, Ubuntu… Download the Linux file, make it executable (right-click → Properties), then run it. The games run through Proton or Wine, and the launcher installs what they need by itself; the <a href="https://github.com/ludvdber/AccioLauncher#linux--bazzite" target="_blank" rel="noopener">Linux guide</a> covers the setup. All nine games have been tried on Linux and work. Something wrong? Tell us on <a href="https://discord.gg/TNwDQd7KGe" target="_blank" rel="noopener">Discord</a> or <a href="https://github.com/ludvdber/AccioLauncher/issues/new/choose" target="_blank" rel="noopener">GitHub</a>.',
      faq10_q: 'Can I change the difficulty?', faq10_a: 'Yes, since version 1.4, from Philosopher’s Stone to Half-Blood Prince: Relaxed, Normal, Hard or Hardcore, Story in Order of the Phoenix, and “Custom” to set each modifier. For the bravest, one life: the first death ends the run, and your usual saves are never touched. These modes are still being tested, so your feedback on Discord is welcome.',
      support_heading: 'Support the project',
      support_text: 'Made by one person in their spare time, with no ads and nothing to buy — simply to bring these games back to life.',
      support_goal: 'Ko-fi goal: €100, for the domain names, hosting and backups of Accio and the other free projects. Donations pay for no game.',
      kofi_cta: 'Buy me a coffee on Ko-fi',
      footer_oss: 'Source code on <a href="https://github.com/ludvdber/AccioLauncher" target="_blank" rel="noopener">GitHub</a> — GNU GPL v3 licence.',
      fl_launcher: 'The launcher', fl_catalog: 'The game catalogue', fl_issues: 'Report a bug',
      legal1: 'Accio Launcher is an independent community project, not affiliated with Warner Bros. Entertainment Inc. or Electronic Arts Inc. Harry Potter™ is a registered trademark of Warner Bros. Entertainment Inc. © Wizarding World.',
      legal2: 'This software is provided free of charge and as is. Users must legally own the games they install.',
      page_title: 'Accio Launcher — Every Harry Potter PC game',
      page_desc: 'All 9 Harry Potter PC games (2001–2011) in one launcher, from your disc, an ISO image or a game you already have installed. Resolution and graphics already set. Free and open-source.',
      alt_hp1: "Box art for Harry Potter and the Philosopher’s Stone (2001)",
      alt_hp2: 'Box art for Harry Potter and the Chamber of Secrets (2002)',
      alt_qwc: 'Box art for Harry Potter: Quidditch World Cup (2003)',
      alt_hp3: 'Box art for Harry Potter and the Prisoner of Azkaban (2004)',
      alt_hp4: 'Box art for Harry Potter and the Goblet of Fire (2005)',
      alt_hp5: 'Box art for Harry Potter and the Order of the Phoenix (2007)',
      alt_hp6: 'Box art for Harry Potter and the Half-Blood Prince (2009)',
      alt_hp7: 'Box art for Harry Potter and the Deathly Hallows — Part 1 (2010)',
      alt_hp8: 'Box art for Harry Potter and the Deathly Hallows — Part 2 (2011)',
      alt_launcher: 'Accio Launcher showing a game page and a carousel of all nine covers',
      alt_before: 'Original graphics', alt_after: 'Enhanced graphics',
      ph_before: 'Before — Original', ph_after: 'After — Enhanced',
      alt_prev2: 'An installed game: the Play button, playtime and the settings cog',
      alt_prev3: 'A game’s image settings, from render resolution to texture sharpness',
      alt_prev4: 'The Collections: Half-Blood Prince cutscenes, with their sound and a seek bar',
      alt_prev5: 'The characters of Philosopher’s Stone, with Harry in 3D as he looks in the game',
      alt_prev6: 'A save’s folio, read from the save file: Chocolate Frog cards found, the House Cup and spells learned',
      alt_prev7: 'Bring your own copy: the disc, its image, an archive or a game already installed',
      alt_prev8: 'Speedrun mode for Philosopher’s Stone, in beta: categories, timer rules and leaderboard',
      aria_music: 'Music', title_music: 'Ambient music', aria_menu: 'Menu',
      aria_close: 'Close', aria_compare: 'Before/after comparison', aria_top: 'Back to top',
      dl_thanks_title: 'Your download has started. Enjoy the games!',
      dl_thanks_linux: 'On Linux, make the file executable (right-click → Properties), then run it. Something wrong? Tell us on <a href="https://discord.gg/TNwDQd7KGe" target="_blank" rel="noopener">Discord</a> or <a href="https://github.com/ludvdber/AccioLauncher/issues/new/choose" target="_blank" rel="noopener">GitHub</a>.',
      dl_thanks_star: 'If you enjoy it, a <a href="https://github.com/ludvdber/AccioLauncher" target="_blank" rel="noopener">star on GitHub</a> helps other players find it.',
      ee_main: 'I solemnly swear that I am up to no good.',
      ee_sub: 'Mischief managed.'
    },
    es: {
      nav_games: 'Juegos', nav_compare: 'Antes/Después', nav_community: 'Comunidad', nav_dl: 'Descargar',
      hero_cta: 'Descargar para Windows', hero_downloads: 'descargas', hero_own: 'Los juegos siguen siendo propiedad de Warner Bros. y Electronic Arts: para jugarlos legalmente, hay que poseer una copia original (CD, DVD o compra digital).',
      hero_typed: 'Revive los 9 juegos de Harry Potter para PC con gráficos modernos.',
      hero_warn_q: 'Windows mostrará una advertencia la primera vez que lo abras. Es normal.',
      hero_warn_a: 'Como el launcher es gratuito, no está firmado con un certificado de pago, así que Windows muestra «Windows protegió su PC». Haz clic en <em>Más información</em> y después en <em>Ejecutar de todas formas</em>.',
      games_heading: 'Los juegos', games_sub: 'Publicados entre 2001 y 2011. Los nueve se pueden jugar en el launcher, incluida la Copa del Mundo de Quidditch.', games_cta: 'Descargar para Windows',
      game1_title: 'La piedra filosofal',
      game2_title: 'La cámara secreta',
      game3_title: 'El prisionero de Azkaban',
      game4_title: 'El cáliz de fuego',
      game5_title: 'La Orden del Fénix',
      game6_title: 'El misterio del príncipe',
      game7_title: 'Las Reliquias de la Muerte — 1',
      game8_title: 'Las Reliquias de la Muerte — 2',
      gameq_title: 'Quidditch, Copa del Mundo',
      preview_heading: 'El launcher', preview_sub: 'Todo está listo desde el primer arranque. Elige un juego y a jugar.',
      preview_tab1: 'Catálogo', preview_tab2: 'Juego instalado', preview_tab3: 'Ajustes',
      preview_tab4: 'Colecciones', preview_tab5: 'Personajes', preview_tab6: 'Folio',
      preview_tab7: 'Tu copia', preview_tab8: 'Carrera (beta)',
      pf1: 'Instala desde tu disco, una imagen ISO o un juego ya instalado',
      pf2: 'Tres niveles de calidad de imagen',
      pf3: 'Mandos de PlayStation',
      pf4: 'Continuar en un clic',
      pf5: 'La música y las cinemáticas',
      pf6: 'Folio, medallas y personajes en 3D',
      compare_heading: 'Antes / Después', compare_sub: 'Así cambian los gráficos, juego a juego.',
      ctab1: 'Pasillos de Hogwarts', ctab2: 'Sala común',
      ctab3: 'Biblioteca', ctab4: 'El castillo',
      ctab5: 'La Madriguera', ctab6: 'Los terrenos de noche',
      ctab7: 'El pasillo de las antorchas', ctab8: 'Un pasillo del castillo', ctab9: 'El Bosque Prohibido',
      ctab10: 'La boda', ctab11: 'Gringotts',
      ctab12: 'El desafío de pases', ctab13: 'El estadio',
      slider_hint: 'Arrastra para comparar',
      compare_caption: 'Antes: el juego tal como salió. Después: el mismo momento con Accio Launcher.',
      community_heading: 'Comunidad',
      community_sub: 'Accio Launcher crece gracias a su comunidad. Tus reportes ayudan a corregir errores, y tus capturas, a que más gente lo descubra.',
      ccard1_t: 'Reporta un error',
      ccard1_d: 'Si un juego no arranca, una descarga se queda a medias o algo se ve raro, abre un reporte en GitHub. Es la forma más rápida de que se arregle, y así les ahorras el mismo problema a los demás.',
      ccard1_cta: 'Abrir un reporte',
      ccard2_t: 'Comparte tus capturas',
      ccard2_d: 'Un pasillo de Hogwarts bien iluminado, un duelo captado en el momento justo, el castillo al atardecer… Si haces una captura que te gusta, publícala en el canal #accio-medias de Discord, directamente desde la galería del launcher. Las mejores aparecerán en esta web, con tu nombre: al publicar allí, aceptas que se muestren aquí.',
      ccard4_t: '¿Dibujas?',
      ccard4_d: 'Portadas, tráileres, cromos de magos, pantallas de carga: el launcher y los juegos buscan artistas. Cada obra que se use lleva el nombre de su autor.',
      ccard4_cta: 'Ver qué buscamos',
      ccard3_t: '¿Tienes una idea?',
      ccard3_d: 'Si crees que al launcher le falta alguna función o hay algo que cambiarías, cuéntalo en GitHub. Ya está en español, francés e inglés, y para añadir otro idioma no hace falta programar: basta con traducir un archivo.',
      ccard3_cta: 'Sugerir', ccard3_cta2: 'Ayudar a traducir',
      faq_heading: 'Preguntas frecuentes',
      faq1_q: '¿Es legal?', faq1_a: 'Accio Launcher no contiene ningún archivo de los juegos. Los archivos que instala sustituyen discos originales dañados, perdidos o ilegibles en un PC actual: están pensados para quienes poseen una copia original de cada juego (CD, DVD o compra digital). Los juegos siguen siendo propiedad de Warner Bros. y Electronic Arts, y el proyecto no tiene relación con ninguna de las dos. Si un titular de derechos pide retirar un archivo, se retira en 48 horas.',
      faq11_q: 'Ya tengo los juegos, ¿puedo usar mi copia?', faq11_a: 'Sí, puedes usar tu CD o DVD, una imagen ISO, un archivo comprimido o un juego ya instalado.',
      faq2_q: '¿Es gratis?', faq2_a: 'Sí, completamente. Es de código abierto, no tiene anuncios y no recopila tus datos.',
      faq3_q: '¿Es seguro?', faq3_a: 'El código es público en GitHub. Cada descarga se verifica: si un archivo llega dañado o modificado, se descarta. No hace falta crear una cuenta, no se recopila ningún dato y no hay anuncios.',
      faq4_q: '¿Cómo se ven los gráficos?', faq4_a: 'La imagen se adapta a la resolución de tu pantalla, hasta 4K, con bordes más limpios y una iluminación retocada, según el juego. En los ajustes del juego puedes elegir entre tres niveles, de Ligera a Máxima. Todo viene ya configurado, así que no tienes que instalar nada más.',
      faq5_q: '¿Están disponibles los 9 juegos?', faq5_a: 'Sí: los ocho juegos basados en las películas y, desde la versión 1.6.1, Quidditch, Copa del Mundo.',
      faq6_q: '¿Por qué Windows muestra una advertencia?', faq6_a: 'Es normal. El launcher es gratuito y no tiene certificado de firma, que cuesta varios cientos de euros al año, así que Windows muestra «Windows protegió su PC». Haz clic en <em>Más información</em> y después en <em>Ejecutar de todas formas</em>. El archivo se descarga directamente de la página del proyecto en GitHub, el mismo sitio donde está el código.',
      faq7_q: '¿Tengo que reinstalarlo con cada actualización?', faq7_a: 'No. El launcher se actualiza con un solo clic y tus juegos instalados se quedan como están.',
      faq8_q: '¿Qué necesito para jugar?', faq8_a: 'Windows 10 u 11, o Linux, 8 GB de RAM y una tarjeta gráfica con 2 GB de memoria. Asegúrate de tener espacio para el juego más grande: el launcher comprueba el espacio libre y te avisa antes de descargar.',
      faq9_q: '¿Y en Linux o Steam Deck?', faq9_a: 'Sí: Steam Deck, Bazzite, Fedora, Ubuntu… Descarga el archivo para Linux, hazlo ejecutable (clic derecho → Propiedades) y ábrelo. Los juegos funcionan con Proton o Wine, y el launcher instala él mismo lo que les falta; la <a href="https://github.com/ludvdber/AccioLauncher#linux--bazzite" target="_blank" rel="noopener">guía para Linux</a> explica la instalación. Los nueve juegos se han probado en Linux y funcionan. ¿Algún problema? Cuéntanoslo en <a href="https://discord.gg/TNwDQd7KGe" target="_blank" rel="noopener">Discord</a> o en <a href="https://github.com/ludvdber/AccioLauncher/issues/new/choose" target="_blank" rel="noopener">GitHub</a>.',
      faq10_q: '¿Se puede ajustar la dificultad?', faq10_a: 'Sí, desde la versión 1.4, de La piedra filosofal a El misterio del príncipe: Relajado, Normal, Difícil o Hardcore, Relato en La Orden del Fénix, y «Personalizada» para ajustar cada modificador. Para los más valientes, una sola vida: la primera muerte termina la partida, sin tocar nunca tus partidas habituales. Estos modos aún están en pruebas: tus comentarios son bienvenidos en Discord.',
      support_heading: 'Apoya el proyecto',
      support_text: 'Lo desarrolla una sola persona en su tiempo libre, sin anuncios ni nada que comprar, solo por las ganas de devolverles la vida a estos juegos.',
      support_goal: 'Objetivo en Ko-fi: 100 €, para los dominios, el alojamiento y las copias de seguridad de Accio y de los demás proyectos gratuitos. Las donaciones no pagan ningún juego.',
      kofi_cta: 'Invítame a un café en Ko-fi',
      footer_oss: 'Código fuente en <a href="https://github.com/ludvdber/AccioLauncher" target="_blank" rel="noopener">GitHub</a> — licencia GNU GPL v3.',
      fl_launcher: 'El launcher', fl_catalog: 'El catálogo de juegos', fl_issues: 'Reportar un error',
      legal1: 'Accio Launcher es un proyecto comunitario independiente, no afiliado a Warner Bros. Entertainment Inc. ni a Electronic Arts Inc. Harry Potter™ es una marca registrada de Warner Bros. Entertainment Inc. © Wizarding World.',
      legal2: 'Este software se ofrece gratis y tal cual. Cada usuario debe tener legalmente los juegos que instala.',
      page_title: 'Accio Launcher — Todos los juegos de Harry Potter para PC',
      page_desc: 'Los 9 juegos de Harry Potter para PC (2001–2011) en un solo launcher, desde tu disco, una imagen ISO o un juego ya instalado. Resolución y gráficos ya ajustados. Gratis y de código abierto.',
      alt_hp1: 'Portada de Harry Potter y la piedra filosofal (2001)',
      alt_hp2: 'Portada de Harry Potter y la cámara secreta (2002)',
      alt_qwc: 'Portada de Harry Potter: Quidditch, Copa del Mundo (2003)',
      alt_hp3: 'Portada de Harry Potter y el prisionero de Azkaban (2004)',
      alt_hp4: 'Portada de Harry Potter y el cáliz de fuego (2005)',
      alt_hp5: 'Portada de Harry Potter y la Orden del Fénix (2007)',
      alt_hp6: 'Portada de Harry Potter y el misterio del príncipe (2009)',
      alt_hp7: 'Portada de Harry Potter y las Reliquias de la Muerte — Parte 1 (2010)',
      alt_hp8: 'Portada de Harry Potter y las Reliquias de la Muerte — Parte 2 (2011)',
      alt_launcher: 'Accio Launcher mostrando la ficha de un juego y el carrusel con las nueve portadas',
      alt_before: 'Gráficos originales', alt_after: 'Gráficos mejorados',
      ph_before: 'Antes — Original', ph_after: 'Después — Mejorado',
      alt_prev2: 'Un juego instalado: el botón Jugar, el tiempo de juego y el engranaje de ajustes',
      alt_prev3: 'Los ajustes de imagen de un juego, de la resolución de renderizado a la nitidez de las texturas',
      alt_prev4: 'Las Colecciones: las cinemáticas de El misterio del príncipe, con su sonido y una barra de reproducción',
      alt_prev5: 'Los personajes de La piedra filosofal, con Harry en 3D tal como aparece en el juego',
      alt_prev6: 'El folio de una partida, leído en la partida guardada: cromos de ranas de chocolate encontrados, la Copa de las Casas y hechizos aprendidos',
      alt_prev7: 'Traer tu copia: el disco, su imagen, un archivo comprimido o un juego ya instalado',
      alt_prev8: 'El modo carrera de La piedra filosofal, en beta: categorías, reglas del cronómetro y clasificación',
      aria_music: 'Música', title_music: 'Música ambiental', aria_menu: 'Menú',
      aria_close: 'Cerrar', aria_compare: 'Comparación antes/después', aria_top: 'Volver arriba',
      dl_thanks_title: 'Ya se está descargando. ¡Que lo disfrutes!',
      dl_thanks_linux: 'En Linux, haz el archivo ejecutable (clic derecho → Propiedades) y ábrelo. ¿Algún problema? Cuéntanoslo en <a href="https://discord.gg/TNwDQd7KGe" target="_blank" rel="noopener">Discord</a> o en <a href="https://github.com/ludvdber/AccioLauncher/issues/new/choose" target="_blank" rel="noopener">GitHub</a>.',
      dl_thanks_star: 'Si te gusta, <a href="https://github.com/ludvdber/AccioLauncher" target="_blank" rel="noopener">dale una estrella en GitHub</a>: así más jugadores lo descubren.',
      ee_main: 'Juro solemnemente que mis intenciones no son buenas.',
      ee_sub: 'Travesura realizada.'
    }
  };

  var currentLang = 'fr';
  var langSwitch = document.getElementById('lang-switch');
  var langBtns = document.querySelectorAll('#lang-switch button[data-lang]');
  var frTexts = {}, frAttrs = {};

  // Save original FR texts
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    frTexts[el.getAttribute('data-i18n')] = el.innerHTML;
  });

  // Certains textes ne sont pas du contenu mais des attributs : la description
  // d'une image, le libelle d'un bouton sans mot. Ils se traduisent aussi, sinon
  // un lecteur d'ecran anglais ou espagnol entend du francais.
  var I18N_ATTRS = { 'data-i18n-alt': 'alt', 'data-i18n-label': 'aria-label', 'data-i18n-title': 'title',
                   'data-i18n-desc': 'data-desc' };
  var attrRoots = [document];
  if (detailTpl) attrRoots.push(detailTpl.content);
  attrRoots.forEach(function (root) {
    Object.keys(I18N_ATTRS).forEach(function (da) {
      root.querySelectorAll('[' + da + ']').forEach(function (el) {
        frAttrs[el.getAttribute(da)] = el.getAttribute(I18N_ATTRS[da]);
      });
    });
  });

  function applyAttrs(root, lang) {
    Object.keys(I18N_ATTRS).forEach(function (da) {
      root.querySelectorAll('[' + da + ']').forEach(function (el) {
        var key = el.getAttribute(da);
        var val = lang === 'fr' ? frAttrs[key] : (i18n[lang] || {})[key];
        if (val !== undefined && val !== null) el.setAttribute(I18N_ATTRS[da], val);
      });
    });
  }

  var descEl = document.querySelector('meta[name="description"]');
  var frPage = { title: document.title, desc: descEl ? descEl.getAttribute('content') : '' };

  function setLang(lang) {
    if (lang !== 'fr' && !i18n[lang]) lang = 'fr';
    currentLang = lang;
    document.documentElement.lang = lang;
    langBtns.forEach(function (b) {
      var on = b.getAttribute('data-lang') === lang;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    var dict = lang === 'fr' ? frTexts : i18n[lang];
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) el.innerHTML = dict[key];
    });
    applyAttrs(document, lang);
    refreshPreview();
    document.title = lang === 'fr' ? frPage.title : (i18n[lang].page_title || frPage.title);
    if (descEl) {
      descEl.setAttribute('content', lang === 'fr' ? frPage.desc : (i18n[lang].page_desc || frPage.desc));
    }
    // Update game detail panel if open
    if (activeGame >= 0 && activeDetail && gameDescs[lang]) {
      var gd = gameDescs[lang][activeGame];
      activeDetail.querySelector('.gcard-detail-year').textContent = gd.y;
      activeDetail.querySelector('.gcard-detail-title').textContent = gd.t;
      activeDetail.querySelector('.gcard-detail-text').textContent = gd.d;
      fillFixes(activeDetail, lang, activeGame);
    }
    renderBuild();
    renderDiscord();
    // Re-run typing animation with correct language
    if (typed && lang !== typedLang) {
      typedLang = lang;
      phrase = lang === 'fr' ? frPhrase : i18n[lang].hero_typed;
      if (reduced) { typed.textContent = phrase; } else { startTyping(200); }
    }
  }

  function pickLang(lang) {
    setLang(lang);
    try { localStorage.setItem('accio-lang', lang); } catch (e) {}
    // Sur mobile le selecteur vit dans le menu : le choix fait, on referme.
    if (navLinks && burger && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    }
  }

  langBtns.forEach(function (b) {
    b.addEventListener('click', function () { pickLang(b.getAttribute('data-lang')); });
  });

  // Un groupe radio se parcourt aux fleches, pas a la tabulation : une seule
  // tabulation entre dans le groupe, les fleches choisissent la langue.
  if (langSwitch) {
    langSwitch.addEventListener('keydown', function (e) {
      var list = Array.prototype.slice.call(langBtns);
      var i = list.indexOf(document.activeElement);
      if (i < 0) return;
      var next;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = i - 1;
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = i + 1;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = list.length - 1;
      else return;
      e.preventDefault();
      next = (next + list.length) % list.length;
      pickLang(list[next].getAttribute('data-lang'));
      list[next].focus();
    });
  }

  // Langue d'ouverture : le choix precedent s'il existe, sinon celle du
  // navigateur si on la parle, sinon le francais.
  var startLang = '';
  try { startLang = localStorage.getItem('accio-lang') || ''; } catch (e) {}
  if (!startLang) {
    var navLang = (navigator.language || '').slice(0, 2).toLowerCase();
    if (navLang === 'en' || navLang === 'es') startLang = navLang;
  }
  if (startLang && startLang !== 'fr') setLang(startLang);

})();
