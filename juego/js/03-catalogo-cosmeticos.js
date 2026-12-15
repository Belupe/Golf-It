  // ================================================================ catálogo de cosméticos (50 de cada tipo; cuanto más bonito, más caro)
  const HATS = [
    { id: 'none', name: 'Sin sombrero', price: 0, ic: '⚪' }, { id: 'gorra', name: 'Gorra', price: 0, ic: '🧢' },
    { id: 'gorro', name: 'Gorro de lana', price: 150, ic: '🧶' }, { id: 'boina', name: 'Boina', price: 150, ic: '🟤' },
    { id: 'antena', name: 'Antena', price: 200, ic: '📡' }, { id: 'cuernos', name: 'Cuernos', price: 200, ic: '😈' },
    { id: 'fiesta', name: 'Gorro de fiesta', price: 250, ic: '🥳' }, { id: 'bombin', name: 'Bombín', price: 250, ic: '🎩' },
    { id: 'chef', name: 'Gorro de chef', price: 250, ic: '👨‍🍳' }, { id: 'birrete', name: 'Birrete', price: 250, ic: '🎓' },
    { id: 'navidad', name: 'Gorro de Navidad', price: 300, ic: '🎅' }, { id: 'marinero', name: 'Gorro de marinero', price: 300, ic: '⚓' },
    { id: 'fez', name: 'Fez', price: 300, ic: '🔴' }, { id: 'paja', name: 'Sombrero de paja', price: 300, ic: '👒' },
    { id: 'chistera', name: 'Chistera', price: 350, ic: '🎩' }, { id: 'vaquero', name: 'Sombrero vaquero', price: 350, ic: '🤠' },
    { id: 'cascos', name: 'Auriculares', price: 350, ic: '🎧' }, { id: 'lazo', name: 'Lazo', price: 350, ic: '🎀' },
    { id: 'gato', name: 'Orejas de gato', price: 400, ic: '🐱' }, { id: 'conejo', name: 'Orejas de conejo', price: 400, ic: '🐰' },
    { id: 'oso', name: 'Orejas de oso', price: 400, ic: '🐻' }, { id: 'flor', name: 'Flor', price: 400, ic: '🌼' },
    { id: 'helice', name: 'Gorra con hélice', price: 450, ic: '🚁' }, { id: 'vikingo', name: 'Casco vikingo', price: 450, ic: '⛑️' },
    { id: 'policia', name: 'Gorra de policía', price: 450, ic: '👮' }, { id: 'pirata', name: 'Sombrero pirata', price: 500, ic: '🏴‍☠️' },
    { id: 'bruja', name: 'Sombrero de bruja', price: 500, ic: '🧙' }, { id: 'bombero', name: 'Casco de bombero', price: 500, ic: '🚒' },
    { id: 'minero', name: 'Casco de minero', price: 550, ic: '⛏️' }, { id: 'ushanka', name: 'Gorro ruso', price: 550, ic: '🧣' },
    { id: 'punk', name: 'Cresta punk', price: 600, ic: '🤘' }, { id: 'laurel', name: 'Corona de laurel', price: 600, ic: '🌿' },
    { id: 'pato', name: 'Patito de goma', price: 650, ic: '🦆' }, { id: 'seta', name: 'Seta', price: 650, ic: '🍄' },
    { id: 'romano', name: 'Casco romano', price: 700, ic: '🏛️' }, { id: 'aureola', name: 'Aureola', price: 750, ic: '😇' },
    { id: 'mago', name: 'Sombrero de mago', price: 800, ic: '🪄' }, { id: 'tarta', name: 'Tarta de cumpleaños', price: 850, ic: '🎂' },
    { id: 'corona', name: 'Corona', price: 900, ic: '👑' }, { id: 'tiara', name: 'Tiara', price: 950, ic: '💎' },
    { id: 'unicornio', name: 'Cuerno de unicornio', price: 1100, ic: '🦄' }, { id: 'nube', name: 'Nube con lluvia', price: 1200, ic: '🌧️' },
    { id: 'astronauta', name: 'Casco de astronauta', price: 1400, ic: '👨‍🚀' }, { id: 'murcielago', name: 'Alas de murciélago', price: 1500, ic: '🦇' },
    { id: 'dragon', name: 'Cuernos de dragón', price: 1700, ic: '🐲' }, { id: 'alas', name: 'Alas de ángel', price: 2000, ic: '🪽' },
    { id: 'planeta', name: 'Planeta con anillos', price: 2400, ic: '🪐' }, { id: 'arcoaureola', name: 'Aureola arcoíris', price: 2800, ic: '🌈' },
    { id: 'diamantes', name: 'Corona de diamantes', price: 3500, ic: '💠' }, { id: 'fuegocorona', name: 'Corona de fuego', price: 5000, ic: '🔥' }
  ];
  // caras: solo los rasgos (ojos, boca…); la "piel" es la propia bola, así que la cara toma el color de la bola
  const FACES = [
    { id: 'none', name: 'Sin cara', price: 0 },
    { id: 'feliz', name: 'Feliz', price: 0, eyes: 'round', mouth: 'smile' },
    { id: 'contento', name: 'Contento', price: 0, eyes: 'happy', mouth: 'smile' },
    { id: 'serio', name: 'Serio', price: 100, eyes: 'dot', mouth: 'flat' },
    { id: 'sorpresa', name: 'Sorprendido', price: 100, eyes: 'big', mouth: 'o' },
    { id: 'triste', name: 'Triste', price: 150, eyes: 'round', mouth: 'frown', brows: 'sad' },
    { id: 'enfadado', name: 'Enfadado', price: 150, eyes: 'round', mouth: 'frown', brows: 'angry' },
    { id: 'guino', name: 'Guiño', price: 150, eyes: 'wink', mouth: 'smirk' },
    { id: 'dormido', name: 'Dormido', price: 150, eyes: 'closed', mouth: 'o', extra: 'zzz' },
    { id: 'risa', name: 'Carcajada', price: 200, eyes: 'happy', mouth: 'grin' },
    { id: 'lengua', name: 'Bromista', price: 200, eyes: 'wink', mouth: 'tongue' },
    { id: 'tierno', name: 'Tierno', price: 200, eyes: 'round', mouth: 'smile', extra: 'blush' },
    { id: 'pecas', name: 'Pecoso', price: 200, eyes: 'round', mouth: 'grin', extra: 'freckles' },
    { id: 'nervioso', name: 'Nervioso', price: 250, eyes: 'big', mouth: 'wavy', extra: 'sweat' },
    { id: 'llorando', name: 'Llorando', price: 250, eyes: 'closed', mouth: 'frown', extra: 'tears' },
    { id: 'beso', name: 'Besito', price: 250, eyes: 'happy', mouth: 'kiss', extra: 'blush' },
    { id: 'gatito', name: 'Gatito', price: 300, eyes: 'happy', mouth: 'cat', extra: 'whiskers' },
    { id: 'vampiro', name: 'Vampiro', price: 300, eyes: 'round', mouth: 'fangs', brows: 'angry' },
    { id: 'mareado', name: 'Mareado', price: 300, eyes: 'spiral', mouth: 'wavy' },
    { id: 'ko', name: 'K.O.', price: 300, eyes: 'x', mouth: 'o' },
    { id: 'empollon', name: 'Empollón', price: 350, eyes: 'glasses', mouth: 'teeth' },
    { id: 'bigote', name: 'Bigotudo', price: 350, eyes: 'dot', mouth: 'mustache' },
    { id: 'barba', name: 'Barbudo', price: 350, eyes: 'round', mouth: 'beard', brows: 'flat' },
    { id: 'payaso', name: 'Payaso', price: 400, eyes: 'round', mouth: 'grin', extra: 'clown' },
    { id: 'gafas', name: 'Gafas de sol', price: 400, eyes: 'sunglasses', mouth: 'smirk' },
    { id: 'pirata', name: 'Pirata', price: 400, eyes: 'patch', mouth: 'grin', extra: 'scar' },
    { id: 'monoculo', name: 'Elegante', price: 450, eyes: 'monocle', mouth: 'mustache' },
    { id: 'enamorado', name: 'Enamorado', price: 450, eyes: 'heart', mouth: 'smile', extra: 'blush' },
    { id: 'estrellas', name: 'Alucinado', price: 450, eyes: 'star', mouth: 'grin' },
    { id: 'dinero', name: 'Forrado', price: 500, eyes: 'money', mouth: 'grin' },
    { id: 'robot', name: 'Robot', price: 500, eyes: 'visor', mouth: 'robot' },
    { id: 'ciclope', name: 'Cíclope', price: 550, eyes: 'cyclops', mouth: 'teeth' },
    { id: 'alien', name: 'Alien', price: 550, eyes: 'alien', mouth: 'flat' },
    { id: 'tresojos', name: 'Tres ojos', price: 600, eyes: 'three', mouth: 'o' },
    { id: 'anime', name: 'Anime', price: 650, eyes: 'anime', mouth: 'smile', extra: 'blush' },
    { id: 'ninja', name: 'Ninja', price: 700, eyes: 'angry', mouth: 'none', extra: 'mask' },
    { id: 'zorro', name: 'Justiciero', price: 700, eyes: 'round', mouth: 'smirk', extra: 'zorro' },
    { id: 'calavera', name: 'Calavera', price: 800, eyes: 'hollow', mouth: 'skull' },
    { id: 'diablo', name: 'Diablillo', price: 850, eyes: 'angry', mouth: 'fangs', brows: 'angry', extra: 'goatee' },
    { id: 'angel', name: 'Angelito', price: 900, eyes: 'happy', mouth: 'smile', extra: 'lashes' },
    { id: 'pintado', name: 'Guerrero', price: 1000, eyes: 'angry', mouth: 'flat', extra: 'warpaint' },
    { id: 'mariposa', name: 'Mariposa', price: 1100, eyes: 'round', mouth: 'smile', extra: 'butterfly' },
    { id: 'gatoflor', name: 'Gato en flor', price: 1200, eyes: 'cat', mouth: 'cat', extra: 'whiskers' },
    { id: 'galaxia', name: 'Mirada galáctica', price: 1400, eyes: 'galaxy', mouth: 'smile' },
    { id: 'tigre', name: 'Tigre', price: 1600, eyes: 'cat', mouth: 'fangs', extra: 'tiger' },
    { id: 'payasoterror', name: 'Payaso siniestro', price: 1900, eyes: 'hollow', mouth: 'scary', extra: 'clown' },
    { id: 'cyborg', name: 'Cíborg', price: 2300, eyes: 'cyborg', mouth: 'robot', extra: 'circuit' },
    { id: 'arcoiris', name: 'Arcoíris', price: 2800, eyes: 'heart', mouth: 'grin', extra: 'rainbow' },
    { id: 'rey', name: 'Rey del hoyo', price: 3500, eyes: 'sunglasses', mouth: 'grin', extra: 'gold' },
    { id: 'leyenda', name: 'Leyenda', price: 5000, eyes: 'galaxy', mouth: 'grin', extra: 'aura' }
  ];
  // estelas: c = colores (inicio, final), w = grosor, dash = punteada, dbl = doble, pk = partículas, rb = arcoíris, up = las partículas suben
  const TRAILS = [
    { id: 'ninguna', name: 'Sin estela', price: 0 }, { id: 'basica', name: 'Básica', price: 0, custom: true },
    { id: 'blanca', name: 'Blanca', price: 100, c: ['#ffffff', '#cfd8dc'] }, { id: 'roja', name: 'Roja', price: 100, c: ['#ff5252', '#b71c1c'] },
    { id: 'azul', name: 'Azul', price: 100, c: ['#40c4ff', '#1565c0'] }, { id: 'verde', name: 'Verde', price: 100, c: ['#69f0ae', '#1b5e20'] },
    { id: 'amarilla', name: 'Amarilla', price: 100, c: ['#ffff8d', '#f9a825'] }, { id: 'morada', name: 'Morada', price: 100, c: ['#ea80fc', '#6a1b9a'] },
    { id: 'fina', name: 'Fina', price: 150, custom: true, w: 0.4 }, { id: 'gruesa', name: 'Gruesa', price: 200, custom: true, w: 1.6 },
    { id: 'punteada', name: 'Punteada', price: 200, custom: true, dash: true }, { id: 'doble', name: 'Doble', price: 250, custom: true, dbl: true },
    { id: 'naranja', name: 'Mandarina', price: 250, c: ['#ffd180', '#ff6d00'] }, { id: 'rosa', name: 'Chicle', price: 250, c: ['#ff80ab', '#f50057'] },
    { id: 'menta', name: 'Menta', price: 250, c: ['#a7ffeb', '#00bfa5'] }, { id: 'atardecer', name: 'Atardecer', price: 300, c: ['#ffd54f', '#d81b60'] },
    { id: 'oceano', name: 'Océano', price: 300, c: ['#84ffff', '#283593'] }, { id: 'bosque', name: 'Bosque', price: 300, c: ['#ccff90', '#33691e'] },
    { id: 'uva', name: 'Uva', price: 300, c: ['#b388ff', '#311b92'] }, { id: 'lima', name: 'Limón y lima', price: 300, c: ['#f4ff81', '#64dd17'] },
    { id: 'hielo', name: 'Hielo', price: 350, c: ['#e0f7ff', '#29b6f6'], w: 1.2 }, { id: 'fuego', name: 'Fuego', price: 400, c: ['#ffd54f', '#ff3d00'], pk: 'spark' },
    { id: 'dobleroja', name: 'Doble llama', price: 400, c: ['#ffab40', '#dd2c00'], dbl: true }, { id: 'dobleazul', name: 'Doble rayo', price: 400, c: ['#80d8ff', '#2962ff'], dbl: true },
    { id: 'puntosoro', name: 'Puntos de oro', price: 450, c: ['#fff59d', '#ffab00'], dash: true }, { id: 'nieve', name: 'Nieve', price: 450, c: ['#ffffff', '#b3e5fc'], pk: 'spark', up: true },
    { id: 'chispas', name: 'Chispas', price: 500, custom: true, pk: 'spark', w: 0.6 }, { id: 'estrellas', name: 'Estrellas', price: 550, custom: true, pk: 'star', w: 0.6 },
    { id: 'burbujas', name: 'Burbujas', price: 550, custom: true, pk: 'bubble', w: 0.6, up: true }, { id: 'arcoiris', name: 'Arcoíris', price: 600, rb: true },
    { id: 'pomporosa', name: 'Pompas rosas', price: 650, c: ['#ffc1e3', '#ff4081'], pk: 'bubble', up: true }, { id: 'estrellasoro', name: 'Estrellas de oro', price: 700, c: ['#fff176', '#ffa000'], pk: 'star' },
    { id: 'toxica', name: 'Tóxica', price: 750, c: ['#eeff41', '#00c853'], pk: 'bubble', up: true, w: 1.3 }, { id: 'neon', name: 'Neón', price: 800, c: ['#18ffff', '#d500f9'], w: 1.3 },
    { id: 'plasma', name: 'Plasma', price: 850, c: ['#ea80fc', '#00e5ff'], pk: 'spark', dbl: true }, { id: 'lava', name: 'Lava', price: 900, c: ['#ffea00', '#bf360c'], pk: 'spark', w: 1.5 },
    { id: 'aurora', name: 'Aurora boreal', price: 1000, c: ['#69f0ae', '#7c4dff'], w: 1.5, pk: 'spark', up: true }, { id: 'galaxia', name: 'Galaxia', price: 1100, c: ['#b388ff', '#1a237e'], pk: 'star', w: 1.4 },
    { id: 'arcoirisgorda', name: 'Arcoíris gigante', price: 1200, rb: true, w: 1.8 }, { id: 'arcoirisdoble', name: 'Doble arcoíris', price: 1300, rb: true, dbl: true },
    { id: 'confeti', name: 'Confeti', price: 1400, rb: true, pk: 'spark', w: 0.5 }, { id: 'cometa', name: 'Cometa', price: 1600, c: ['#ffffff', '#40c4ff'], pk: 'star', w: 1.8 },
    { id: 'fenix', name: 'Fénix', price: 1900, c: ['#fff176', '#ff1744'], pk: 'star', w: 1.8, dbl: true }, { id: 'tormenta', name: 'Tormenta eléctrica', price: 2200, c: ['#ffff00', '#651fff'], pk: 'spark', dbl: true, w: 1.2 },
    { id: 'diamante', name: 'Polvo de diamante', price: 2600, c: ['#ffffff', '#80deea'], pk: 'star', up: true, w: 1.2 }, { id: 'arcoirisestrellas', name: 'Arcoíris estelar', price: 3000, rb: true, pk: 'star', w: 1.5 },
    { id: 'dragon', name: 'Aliento de dragón', price: 3600, c: ['#ffee58', '#d50000'], pk: 'spark', w: 2.0, dbl: true }, { id: 'espacio', name: 'Polvo espacial', price: 3900, c: ['#e1bee7', '#304ffe'], pk: 'star', w: 1.7, dbl: true }, { id: 'oro', name: 'Oro puro', price: 4200, c: ['#fff8e1', '#ffb300'], pk: 'star', w: 1.6, up: true },
    { id: 'leyenda', name: 'Leyenda', price: 5000, rb: true, pk: 'star', w: 2.0, dbl: true }
  ];
  // pinturas de la bola: col = color base, pat = dibujo, c2 = segundo color, m = metal, r = rugosidad, em = brillo propio
  const PAINTS = [
    { id: 'custom', name: 'Color personalizado', price: 0, custom: true },
    { id: 'blanco', name: 'Blanco', price: 0, col: '#f5f5f5' }, { id: 'negro', name: 'Negro', price: 100, col: '#212121' },
    { id: 'rojo', name: 'Rojo', price: 100, col: '#e53935' }, { id: 'azul', name: 'Azul', price: 100, col: '#1e88e5' },
    { id: 'verde', name: 'Verde', price: 100, col: '#43a047' }, { id: 'amarillo', name: 'Amarillo', price: 100, col: '#fdd835' },
    { id: 'naranja', name: 'Naranja', price: 100, col: '#fb8c00' }, { id: 'rosa', name: 'Rosa', price: 100, col: '#f06292' },
    { id: 'morado', name: 'Morado', price: 100, col: '#8e24aa' }, { id: 'turquesa', name: 'Turquesa', price: 100, col: '#00acc1' }, { id: 'marron', name: 'Chocolate', price: 100, col: '#6d4c41' },
    { id: 'rayas', name: 'Rayas', price: 200, col: '#ffffff', pat: 'stripes', c2: '#e53935' }, { id: 'rayasazul', name: 'Marinero', price: 200, col: '#ffffff', pat: 'stripes', c2: '#1565c0' },
    { id: 'lunares', name: 'Lunares', price: 200, col: '#e53935', pat: 'dots', c2: '#ffffff' }, { id: 'lunaresrosa', name: 'Lunares rosas', price: 200, col: '#fce4ec', pat: 'dots', c2: '#ec407a' },
    { id: 'cuadros', name: 'Cuadros', price: 250, col: '#ffffff', pat: 'check', c2: '#212121' }, { id: 'picnic', name: 'Picnic', price: 250, col: '#ffffff', pat: 'check', c2: '#e53935' },
    { id: 'gajos', name: 'Gajos', price: 250, col: '#ffeb3b', pat: 'segments', c2: '#ff9800' }, { id: 'sandia', name: 'Sandía', price: 300, col: '#43a047', pat: 'segments', c2: '#1b5e20' },
    { id: 'degradado', name: 'Degradado', price: 300, col: '#ff4081', pat: 'gradient', c2: '#7c4dff' }, { id: 'atardecer', name: 'Atardecer', price: 300, col: '#ffca28', pat: 'gradient', c2: '#d81b60' },
    { id: 'oceano', name: 'Océano', price: 300, col: '#80deea', pat: 'gradient', c2: '#0d47a1' }, { id: 'baloncesto', name: 'Baloncesto', price: 350, col: '#ef6c00', pat: 'basket', c2: '#212121' },
    { id: 'tenis', name: 'Tenis', price: 350, col: '#d4e157', pat: 'tennis', c2: '#ffffff' }, { id: 'futbol', name: 'Fútbol', price: 400, col: '#ffffff', pat: 'soccer', c2: '#212121' },
    { id: 'billar', name: 'Bola 8', price: 400, col: '#111111', pat: 'eight', c2: '#ffffff' }, { id: 'cebra', name: 'Cebra', price: 450, col: '#ffffff', pat: 'zebra', c2: '#111111' },
    { id: 'vaca', name: 'Vaca', price: 450, col: '#ffffff', pat: 'cow', c2: '#212121' }, { id: 'leopardo', name: 'Leopardo', price: 500, col: '#f9a825', pat: 'leopard', c2: '#3e2723' },
    { id: 'camuflaje', name: 'Camuflaje', price: 500, col: '#6b8e23', pat: 'camo', c2: '#3e4a1e' }, { id: 'corazones', name: 'Corazones', price: 550, col: '#ffcdd2', pat: 'hearts', c2: '#e91e63' },
    { id: 'estrellitas', name: 'Estrellitas', price: 550, col: '#1a237e', pat: 'stars', c2: '#ffeb3b' }, { id: 'marmol', name: 'Mármol', price: 650, col: '#eceff1', pat: 'marble', c2: '#90a4ae', r: 0.15 },
    { id: 'madera', name: 'Madera', price: 650, col: '#a1887f', pat: 'wood', c2: '#6d4c41' }, { id: 'arcoiris', name: 'Arcoíris', price: 750, col: '#ffffff', pat: 'rainbow' },
    { id: 'perla', name: 'Perla', price: 800, col: '#fff8f0', m: 0.3, r: 0.12, pat: 'pearl' }, { id: 'caramelo', name: 'Bastón de caramelo', price: 850, col: '#ffffff', pat: 'candy', c2: '#e53935', r: 0.15 },
    { id: 'carbono', name: 'Fibra de carbono', price: 900, col: '#263238', pat: 'carbon', c2: '#37474f', m: 0.4, r: 0.3 }, { id: 'plata', name: 'Plata', price: 1000, col: '#e0e0e0', m: 1, r: 0.2 },
    { id: 'bronce', name: 'Bronce', price: 1000, col: '#cd7f32', m: 1, r: 0.3 }, { id: 'hielo', name: 'Cristal de hielo', price: 1200, col: '#b3e5fc', pat: 'ice', c2: '#ffffff', m: 0.2, r: 0.05 },
    { id: 'neon', name: 'Neón', price: 1400, col: '#18ffff', em: 0.8 }, { id: 'oro', name: 'Oro', price: 1700, col: '#ffc107', m: 1, r: 0.18 },
    { id: 'cromo', name: 'Cromo espejo', price: 2000, col: '#ffffff', m: 1, r: 0.05 }, { id: 'lava', name: 'Lava', price: 2400, col: '#3e2723', pat: 'lava', c2: '#ff6d00', em: 1 },
    { id: 'galaxia', name: 'Galaxia', price: 2900, col: '#0d0628', pat: 'galaxy', c2: '#b388ff', em: 0.6 }, { id: 'holografica', name: 'Holográfica', price: 3500, col: '#ffffff', pat: 'holo', m: 0.6, r: 0.15 },
    { id: 'diamante', name: 'Diamante', price: 4200, col: '#e0f7fa', pat: 'diamond', c2: '#80deea', m: 0.5, r: 0.04 }, { id: 'sol', name: 'Sol', price: 5000, col: '#ffeb3b', pat: 'sun', c2: '#ff6d00', em: 1 }
  ];
  // ---------- tienda: 20 objetos nuevos por pestaña, de 6.000 a 100.000 monedas (cuanto más caro, más bonito) ----------
  const PRICES20 = [6000, 7000, 8000, 9500, 11000, 12500, 14500, 17000, 19500, 22500, 26500, 30500, 35500, 41000, 47500, 55500, 64000, 74500, 86000, 100000];
  const addShop = (list, items) => items.forEach((it, k) => list.push(Object.assign({ price: PRICES20[k], lux: true }, it)));
  addShop(HATS, [
    { id: 's_cupcake', name: 'Magdalena', ic: '🧁' }, { id: 's_sushi', name: 'Sushi', ic: '🍣' },
    { id: 's_girasol', name: 'Girasol', ic: '🌻' }, { id: 's_rana', name: 'Ranita', ic: '🐸' },
    { id: 's_helado', name: 'Helado de 3 bolas', ic: '🍦' }, { id: 's_pinguino', name: 'Pingüino', ic: '🐧' },
    { id: 's_abeto', name: 'Abeto con luces', ic: '🎄' }, { id: 's_castillo', name: 'Castillo', ic: '🏰' },
    { id: 's_faro', name: 'Faro', ic: '🗼' }, { id: 's_cohete', name: 'Cohete', ic: '🚀' },
    { id: 's_carrusel', name: 'Carrusel', ic: '🎠' }, { id: 's_medusa', name: 'Medusa brillante', ic: '🪼' },
    { id: 's_geoda', name: 'Geoda mágica', ic: '🔮' }, { id: 's_luna', name: 'Luna y estrellas', ic: '🌙' },
    { id: 's_nubearco', name: 'Nube arcoíris', ic: '🌈' }, { id: 's_ovni', name: 'Ovni', ic: '🛸' },
    { id: 's_hielo', name: 'Corona de hielo', ic: '❄️' }, { id: 's_pavo', name: 'Pavo real', ic: '🦚' },
    { id: 's_sol', name: 'Corona del sol', ic: '☀️' }, { id: 's_imperial', name: 'Corona imperial', ic: '👑' }
  ]);
  addShop(FACES, [
    { id: 's_uwu', name: 'UwU', eyes: 'happy', mouth: 'uwu', extra: 'blush' },
    { id: 's_chicle', name: 'Chicle', eyes: 'wink', mouth: 'bubblegum', extra: 'freckles' },
    { id: 's_flores', name: 'Flores', eyes: 'happy', mouth: 'smile', extra: 'flowers' },
    { id: 's_brillos', name: 'Ojos brillantes', eyes: 'sparkle', mouth: 'smile', extra: 'blush' },
    { id: 's_cantante', name: 'Cantante', eyes: 'closed', mouth: 'sing', extra: 'notes', ex2: 'blush' },
    { id: 's_gafascor', name: 'Gafas de corazón', eyes: 'heartglasses', mouth: 'grin' },
    { id: 's_hipno', name: 'Hipnótico', eyes: 'hypno', mouth: 'wavy', extra: 'sparkle' },
    { id: 's_luna', name: 'Lunar', eyes: 'moon', mouth: 'smile', extra: 'stars' },
    { id: 's_pintura', name: 'Pintura de fiesta', eyes: 'round', mouth: 'grin', extra: 'facepaint' },
    { id: 's_gema', name: 'Ojos de gema', eyes: 'gem', mouth: 'smile', extra: 'sparkle', ex2: 'blush' },
    { id: 's_estrellado', name: 'Cielo estrellado', eyes: 'starry', mouth: 'o', extra: 'stars', ex2: 'constellation' },
    { id: 's_laser', name: 'Láser', eyes: 'laser', mouth: 'teeth', brows: 'angry' },
    { id: 's_arcoiris', name: 'Ojos arcoíris', eyes: 'rainbowEye', mouth: 'heartSmile', extra: 'blush', ex2: 'sparkle' },
    { id: 's_hada', name: 'Hada', eyes: 'sparkle', mouth: 'heartSmile', extra: 'flowers', ex2: 'sparkle', ex3: 'glitter' },
    { id: 's_dragon', name: 'Mirada de dragón', eyes: 'dragon', mouth: 'fangs', extra: 'flames', ex2: 'glitter' },
    { id: 's_cosmico', name: 'Cósmico', eyes: 'starry', mouth: 'neon', extra: 'constellation', ex2: 'stars', ex3: 'glitter' },
    { id: 's_princesa', name: 'Princesa', eyes: 'gem', mouth: 'heartSmile', extra: 'crownmark', ex2: 'blush', ex3: 'glitter' },
    { id: 's_supernova', name: 'Supernova', eyes: 'nova', mouth: 'neon', extra: 'stars', ex2: 'sparkle', ex3: 'glitter' },
    { id: 's_fenix', name: 'Fénix', eyes: 'flame', mouth: 'heartSmile', extra: 'flames', ex2: 'crownmark', ex3: 'glitter' },
    { id: 's_divino', name: 'Divino', eyes: 'nova', mouth: 'heartSmile', extra: 'halo', ex2: 'sparkle', ex3: 'glitter' }
  ]);
  addShop(TRAILS, [
    { id: 's_hojas', name: 'Hojas de otoño', pal: ['#ffe082', '#ff7043', '#8d6e63'], pk: 'leaf', w: 1.3 },
    { id: 's_caramelo', name: 'Caramelo', pal: ['#ff80ab', '#ffffff', '#80d8ff'], dash: true, w: 1.4 },
    { id: 's_monedas', name: 'Lluvia de monedas', c: ['#fff59d', '#ffb300'], pk: 'coin', w: 1.2 },
    { id: 's_pompas', name: 'Pompas de colores', rb: true, pk: 'bubble', up: true, w: 1.2, pks: 0.16 },
    { id: 's_flores', name: 'Jardín', pal: ['#c8e6c9', '#66bb6a', '#2e7d32'], pk: 'flower', w: 1.4 },
    { id: 's_mariposas', name: 'Mariposas', pal: ['#f8bbd0', '#ce93d8', '#81d4fa'], pk: 'butterfly', up: true, w: 1.3, pks: 0.17 },
    { id: 's_rayos', name: 'Rayos', c: ['#ffff8d', '#2979ff'], pk: 'bolt', dbl: true, w: 1.1 },
    { id: 's_lunas', name: 'Noche de luna', c: ['#c5cae9', '#1a237e'], pk: 'moon', w: 1.7 },
    { id: 's_algodon', name: 'Algodón de azúcar', pal: ['#f8bbd0', '#e1bee7', '#b3e5fc'], pk: 'cloud', w: 2.1, pks: 0.18 },
    { id: 's_tropical', name: 'Tropical', pal: ['#ffeb3b', '#ff9800', '#e91e63', '#00bcd4'], pk: 'flower', dbl: true, w: 1.3 },
    { id: 's_esmeralda', name: 'Esmeralda', c: ['#b9f6ca', '#00c853'], pk: 'gem', w: 1.9, pkn: 1.5 },
    { id: 's_rubi', name: 'Rubí', c: ['#ff8a80', '#b71c1c'], pk: 'gem', w: 1.9, dbl: true, pkn: 1.5 },
    { id: 's_anillos', name: 'Anillos de energía', c: ['#18ffff', '#d500f9'], pk: 'ring', up: true, w: 1.7, pks: 0.2 },
    { id: 's_lactea', name: 'Vía Láctea', pal: ['#ffffff', '#b388ff', '#3d5afe', '#0d0533'], pk: 'star', w: 2.4, pkn: 2 },
    { id: 's_pavo', name: 'Plumas de pavo real', pal: ['#00e5ff', '#00c853', '#2962ff', '#7c4dff'], pk: 'feather', dbl: true, w: 1.8, pks: 0.18 },
    { id: 's_fuegos', name: 'Fuegos artificiales', rb: true, pk: 'spark', w: 0.9, pkn: 3, pks: 0.16 },
    { id: 's_prisma', name: 'Prisma', rb: true, pk: 'gem', dbl: true, w: 2.1, pkn: 2 },
    { id: 's_jade', name: 'Dragón de jade', pal: ['#e0f2f1', '#1de9b6', '#004d40'], pk: 'flame', w: 2.5, dbl: true, pkn: 2, pks: 0.18 },
    { id: 's_real', name: 'Estela real', pal: ['#fffde7', '#ffd54f', '#7b1fa2'], pk: 'coin', w: 2.5, dbl: true, up: true, pkn: 2.5 },
    { id: 's_supernova', name: 'Supernova', rb: true, pk: 'star', w: 3, dbl: true, up: true, pkn: 3, pks: 0.2 }
  ]);
  addShop(PAINTS, [
    { id: 's_acuarela', name: 'Acuarela', col: '#ffffff', pat: 'watercolor' },
    { id: 's_pixel', name: 'Píxeles', col: '#ffffff', pat: 'pixel' },
    { id: 's_fresa', name: 'Fresa', col: '#e53935', pat: 'strawberry', c2: '#fff59d', r: 0.25 },
    { id: 's_rosquilla', name: 'Rosquilla', col: '#f8bbd0', pat: 'donut', c2: '#8d6e63', r: 0.2 },
    { id: 's_citrico', name: 'Cítrico', col: '#ffb300', pat: 'citrus', c2: '#fff8e1', r: 0.25 },
    { id: 's_mosaico', name: 'Mosaico', col: '#eceff1', pat: 'mosaic', r: 0.15 },
    { id: 's_tiedye', name: 'Tie-dye', col: '#ffffff', pat: 'tiedye' },
    { id: 's_geo', name: 'Geométrico', col: '#fafafa', pat: 'geo' },
    { id: 's_ondas', name: 'Ondas retro', col: '#ffe0b2', pat: 'waves' },
    { id: 's_tigre', name: 'Tigre', col: '#fb8c00', pat: 'tiger', c2: '#1b1b1b' },
    { id: 's_jirafa', name: 'Jirafa', col: '#ffe0a3', pat: 'giraffe', c2: '#b5651d' },
    { id: 's_cobre', name: 'Cobre antiguo', col: '#b87333', pat: 'verdigris', c2: '#4db6ac', m: 0.8, r: 0.35 },
    { id: 's_pavo', name: 'Pluma de pavo real', col: '#004d40', pat: 'peacock', r: 0.25 },
    { id: 's_terciopelo', name: 'Terciopelo real', col: '#4a148c', pat: 'velvet', c2: '#ffd54f', r: 0.6 },
    { id: 's_neongrid', name: 'Rejilla neón', col: '#12002b', pat: 'neongrid', em: 0.7 },
    { id: 's_planetas', name: 'Sistema solar', col: '#050816', pat: 'planets', em: 0.45 },
    { id: 's_fuegoazul', name: 'Fuego azul', col: '#000b2e', pat: 'bluefire', em: 1 },
    { id: 's_esmeralda', name: 'Esmeralda tallada', col: '#00c853', pat: 'emerald', m: 0.45, r: 0.05 },
    { id: 's_liquido', name: 'Arcoíris líquido', col: '#ffffff', pat: 'liquid', m: 0.55, r: 0.1 },
    { id: 's_neutron', name: 'Estrella de neutrones', col: '#05001a', pat: 'neutron', em: 1 }
  ]);
  // ---------- objetos EXCLUSIVOS: no se venden, solo salen como premio de misiones ----------
  HATS.push(
    { id: 'x_corona_cristal', name: 'Corona de cristal', ex: true, price: 0, ic: '👑' },
    { id: 'x_halo_angel', name: 'Ángel dorado', ex: true, price: 0, ic: '😇' },
    { id: 'x_galaxia', name: 'Mini galaxia', ex: true, price: 0, ic: '🌌' },
    { id: 'x_dragon_bebe', name: 'Dragoncito', ex: true, price: 0, ic: '🐉' },
    { id: 'x_sombrero_estrellas', name: 'Mago de las estrellas', ex: true, price: 0, ic: '🌠' },
    { id: 'x_cerezo', name: 'Corona de cerezo', ex: true, price: 0, ic: '🌸' },
    { id: 'x_samurai', name: 'Casco samurái', ex: true, price: 0, ic: '⚔️' },
    { id: 'x_arco_neon', name: 'Orejas de gato neón', ex: true, price: 0, ic: '😺' },
    { id: 'x_atomo', name: 'Átomo', ex: true, price: 0, ic: '⚛️' },
    { id: 'x_fenix', name: 'Cresta de fénix', ex: true, price: 0, ic: '🐦‍🔥' }
  );
  FACES.push(
    { id: 'x_kawaii', name: 'Kawaii', ex: true, price: 0, eyes: 'anime', mouth: 'cat', extra: 'blush', ex2: 'hearts' },
    { id: 'x_estelar', name: 'Estelar', ex: true, price: 0, eyes: 'galaxy', mouth: 'smile', extra: 'constellation', ex2: 'sparkle' },
    { id: 'x_neon', name: 'Neón', ex: true, price: 0, eyes: 'neon', mouth: 'neon', extra: 'circuit' },
    { id: 'x_rey', name: 'Rey', ex: true, price: 0, eyes: 'star', mouth: 'grin', extra: 'crownmark', ex2: 'sparkle' },
    { id: 'x_fuego', name: 'Espíritu de fuego', ex: true, price: 0, eyes: 'flame', mouth: 'fangs', brows: 'angry', extra: 'flames' },
    { id: 'x_hielo', name: 'Reina del hielo', ex: true, price: 0, eyes: 'crystal', mouth: 'o', extra: 'frost', ex2: 'blush' },
    { id: 'x_arcoiris', name: 'Arcoíris feliz', ex: true, price: 0, eyes: 'heart', mouth: 'grin', extra: 'rainbow', ex2: 'sparkle' },
    { id: 'x_robot_pro', name: 'Androide', ex: true, price: 0, eyes: 'visor', mouth: 'neon', extra: 'circuit', ex2: 'sparkle' },
    { id: 'x_ninja', name: 'Ninja', ex: true, price: 0, eyes: 'sharp', extra: 'mask', ex2: 'band' },
    { id: 'x_mariposa', name: 'Mariposa', ex: true, price: 0, eyes: 'anime', mouth: 'smile', extra: 'butterfly', ex2: 'sparkle' }
  );
  TRAILS.push(
    { id: 'x_corazones', name: 'Lluvia de corazones', ex: true, price: 0, c: ['#ff80ab', '#f50057'], pk: 'heart', up: true, w: 1.3 },
    { id: 'x_copos', name: 'Ventisca', ex: true, price: 0, c: ['#ffffff', '#81d4fa'], pk: 'snow', w: 1.5 },
    { id: 'x_musica', name: 'Melodía', ex: true, price: 0, rb: true, pk: 'note', up: true, w: 1.2 },
    { id: 'x_petalos', name: 'Pétalos de cerezo', ex: true, price: 0, c: ['#ffe4ef', '#ff8fb8'], pk: 'petal', w: 1.3 },
    { id: 'x_diamantes', name: 'Lluvia de diamantes', ex: true, price: 0, c: ['#e0f7ff', '#00b8d4'], pk: 'gem', dbl: true },
    { id: 'x_vortice', name: 'Vórtice cósmico', ex: true, price: 0, c: ['#ff80ff', '#2a0a6b'], pk: 'star', w: 2.2, dbl: true },
    { id: 'x_sol', name: 'Llamarada solar', ex: true, price: 0, c: ['#fffde7', '#ff6d00'], pk: 'flame', w: 2.2, up: true },
    { id: 'x_aurora2', name: 'Aurora real', ex: true, price: 0, rb: true, pk: 'spark', up: true, w: 2.2, dbl: true },
    { id: 'x_oro_puro', name: 'Oro puro', ex: true, price: 0, c: ['#fff8e1', '#ffb300'], pk: 'gem', w: 1.8 },
    { id: 'x_infinito', name: 'Infinito', ex: true, price: 0, rb: true, pk: 'heart', w: 2.4, dbl: true, up: true }
  );
  PAINTS.push(
    { id: 'x_nebulosa', name: 'Nebulosa', ex: true, price: 0, col: '#0b0420', pat: 'nebula', em: 0.55 },
    { id: 'x_opalo', name: 'Ópalo', ex: true, price: 0, col: '#f3f6ff', pat: 'opal', m: 0.25, r: 0.08 },
    { id: 'x_lava_viva', name: 'Magma', ex: true, price: 0, col: '#1a0a05', pat: 'magma', c2: '#ff6d00', em: 1 },
    { id: 'x_cristal', name: 'Cristal prismático', ex: true, price: 0, col: '#e8f7ff', pat: 'prism', m: 0.4, r: 0.04 },
    { id: 'x_sakura', name: 'Cerezo en flor', ex: true, price: 0, col: '#ffe9f1', pat: 'sakura', c2: '#ff7eb3' },
    { id: 'x_oceano_prof', name: 'Abismo marino', ex: true, price: 0, col: '#02163a', pat: 'deepsea', em: 0.5 },
    { id: 'x_oro_rosa', name: 'Oro rosa', ex: true, price: 0, col: '#f2b8a2', pat: 'hammered', m: 1, r: 0.2 },
    { id: 'x_dragon', name: 'Escamas de dragón', ex: true, price: 0, col: '#1b5e20', pat: 'scales', c2: '#ffd54f', m: 0.4, r: 0.3 },
    { id: 'x_vidriera', name: 'Vidriera', ex: true, price: 0, col: '#111111', pat: 'stained', em: 0.35 },
    { id: 'x_aurora', name: 'Aurora boreal', ex: true, price: 0, col: '#030b1e', pat: 'aurora', em: 0.6 }
  );
  // de dónde sale cada exclusivo
  const EXCL_LEVEL = { 3: 'face:x_kawaii', 6: 'trail:x_corazones', 9: 'paint:x_sakura', 12: 'hat:x_cerezo', 15: 'trail:x_musica', 18: 'face:x_estelar', 21: 'paint:x_opalo', 24: 'hat:x_halo_angel', 27: 'trail:x_aurora2', 30: 'hat:x_corona_cristal' };
  const EXCL_SEASON = [['hat:x_sombrero_estrellas', 'paint:x_aurora'], ['trail:x_copos', 'face:x_hielo'], ['hat:x_dragon_bebe', 'paint:x_dragon'], ['trail:x_sol', 'face:x_fuego'], ['hat:x_fenix', 'paint:x_lava_viva']];
  const EXCL_ACH = { a_holes: 'hat:x_galaxia', a_stars: 'paint:x_nebulosa', a_three: 'face:x_rey', a_hio: 'trail:x_oro_puro', a_campos: 'paint:x_oro_rosa', a_perf: 'hat:x_atomo', a_daily: 'face:x_arcoiris', a_streak: 'trail:x_infinito', a_mday: 'paint:x_vidriera', a_level: 'face:x_mariposa', h_nowall: 'face:x_ninja', h_bank: 'trail:x_vortice', h_jump: 'trail:x_petalos', h_row3: 'hat:x_samurai', h_fast: 'paint:x_cristal', h_birdie: 'trail:x_diamantes', m_online: 'face:x_neon', m_win: 'hat:x_arco_neon', m_comm: 'paint:x_oceano_prof', m_made: 'face:x_robot_pro' };
  const EXCL_TIER = 10;   // los logros dan su exclusivo al reclamar el nivel X
  // modelos 3D de los gorros exclusivos
  const EXHAT = {
    x_corona_cristal(add, g) {
      const gold = stdMat('#ffd54f', { metalness: 0.5, roughness: 0.25, emissive: new THREE.Color('#a07800'), emissiveIntensity: 0.35 });
      const cr = stdMat('#b3e5fc', { transparent: true, opacity: 0.8, roughness: 0.04, metalness: 0.3, emissive: new THREE.Color('#4fc3f7'), emissiveIntensity: 0.45 });
      add(geo('cyl', 0.72, 0.72, 0.26, 32, true), gold, 0, 0.98, 0); add(geo('torus', 0.72, 0.04, 32), gold, 0, 0.86, 0, Math.PI / 2); add(geo('torus', 0.72, 0.04, 32), gold, 0, 1.1, 0, Math.PI / 2);
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, h = k % 2 ? 0.5 : 0.78; add(geo('cone', 0.12, h), cr, Math.cos(a) * 0.68, 1.1 + h / 2, Math.sin(a) * 0.68); add(geo('dodeca', 0.07), stdMat(['#ff4081', '#7c4dff', '#00e5ff', '#76ff03'][k % 4], { roughness: 0.05, emissive: new THREE.Color(['#ff4081', '#7c4dff', '#00e5ff', '#76ff03'][k % 4]), emissiveIntensity: 0.6 }), Math.cos(a) * 0.74, 0.98, Math.sin(a) * 0.74); }
      const p = new THREE.Group(); p.position.y = 1.95; g.add(p);
      const big = new THREE.Mesh(geo('dodeca', 0.2), stdMat('#ffffff', { roughness: 0.02, emissive: new THREE.Color('#80d8ff'), emissiveIntensity: 0.9 })); p.add(big);
      for (let k = 0; k < 5; k++) { const a = k / 5 * TAU, o = new THREE.Mesh(geo('dodeca', 0.07), stdMat(['#ff80ab', '#b388ff', '#84ffff', '#ccff90', '#ffe57f'][k], { emissive: new THREE.Color(['#ff80ab', '#b388ff', '#84ffff', '#ccff90', '#ffe57f'][k]), emissiveIntensity: 0.9 })); o.position.set(Math.cos(a) * 0.42, Math.sin(k) * 0.08, Math.sin(a) * 0.42); p.add(o); }
      g.userData.spin = p;
    },
    x_halo_angel(add, g) {
      const glow = stdMat('#ffe082', { metalness: 0.6, roughness: 0.2, emissive: new THREE.Color('#ffc400'), emissiveIntensity: 1.2 });
      const p = new THREE.Group(); p.position.y = 1.62; g.add(p);
      const h = new THREE.Mesh(geo('torus', 0.55, 0.07, 40), glow); h.rotation.x = Math.PI / 2; p.add(h);
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, s = new THREE.Mesh(geo('dodeca', 0.05), stdMat('#ffffff', { emissive: new THREE.Color('#fff59d'), emissiveIntensity: 1.5 })); s.position.set(Math.cos(a) * 0.55, 0.06, Math.sin(a) * 0.55); p.add(s); }
      const wm = stdMat('#ffffff', { roughness: 0.5, emissive: new THREE.Color('#fff8e1'), emissiveIntensity: 0.35 }), tip = stdMat('#ffe082', { roughness: 0.4, emissive: new THREE.Color('#ffd54f'), emissiveIntensity: 0.5 });
      for (const s of [-1, 1]) for (let k = 0; k < 5; k++) add(geo('sphere', 0.24 - k * 0.025), k === 4 ? tip : wm, s * (0.72 + k * 0.2), 0.42 + k * 0.17 - k * k * 0.02, -0.62 - k * 0.04, 0, 0, s * (0.45 + k * 0.12), 1.5, 0.45, 0.8);
      g.userData.spin = p;
    },
    x_galaxia(add, g) {
      const p = new THREE.Group(); p.position.y = 1.8; p.rotation.x = 0.5; g.add(p);
      const core = new THREE.Mesh(geo('sphere', 0.22), stdMat('#ffffff', { emissive: new THREE.Color('#ffd6ff'), emissiveIntensity: 1.6 })); p.add(core);
      const cols = ['#e040fb', '#7c4dff', '#40c4ff', '#ff80ab', '#ffffff'];
      for (let arm = 0; arm < 2; arm++) for (let k = 0; k < 22; k++) {
        const t = k / 22, a = arm * Math.PI + t * 4.2, r = 0.2 + t * 0.85, col = cols[(k + arm) % cols.length];
        const o = new THREE.Mesh(geo('sphere', 0.08 - t * 0.04), stdMat(col, { emissive: new THREE.Color(col), emissiveIntensity: 1.3 }));
        o.position.set(Math.cos(a) * r, Math.sin(k * 2.1) * 0.03, Math.sin(a) * r); p.add(o);
      }
      add(geo('cyl', 0.05, 0.08, 0.5), stdMat('#b388ff', { emissive: new THREE.Color('#7c4dff'), emissiveIntensity: 0.6, transparent: true, opacity: 0.5 }), 0, 1.25, 0);
      g.userData.spin = p;
    },
    x_dragon_bebe(add, g) {
      const sk = stdMat('#43a047', { roughness: 0.5 }), bel = stdMat('#fff176', { roughness: 0.6 }), wing = stdMat('#7e57c2', { roughness: 0.5 }), horn = stdMat('#ffe082', { roughness: 0.3 }), spk = stdMat('#ff7043', { roughness: 0.5 });
      add(geo('sphere', 0.38), sk, 0, 1.22, -0.08, 0, 0, 0, 1, 0.85, 1.15);
      add(geo('sphere', 0.3), bel, 0, 1.2, 0.12, 0, 0, 0, 0.85, 0.75, 0.6);
      add(geo('sphere', 0.27), sk, 0, 1.6, 0.24);
      add(geo('sphere', 0.15), sk, 0, 1.54, 0.48, 0, 0, 0, 1, 0.8, 1.2);
      for (const s of [-1, 1]) {
        add(geo('sphere', 0.075), stdMat('#ffffff', { roughness: 0.2 }), s * 0.11, 1.68, 0.43); add(geo('sphere', 0.04), stdMat('#111111'), s * 0.11, 1.68, 0.5);
        add(geo('sphere', 0.02), stdMat('#3e2723'), s * 0.05, 1.56, 0.65);
        add(geo('cone', 0.05, 0.2), horn, s * 0.12, 1.86, 0.16, -0.35, 0, -s * 0.2);
        add(geo('cone', 0.26, 0.55), wing, s * 0.42, 1.42, -0.18, 0.2, 0, -s * 1.15, 1, 1, 0.22);
        add(geo('sphere', 0.08), sk, s * 0.2, 0.95, 0.2);
      }
      for (let k = 0; k < 3; k++) add(geo('sphere', 0.14 - k * 0.03), sk, 0, 1.08 - k * 0.07, -0.42 - k * 0.17);
      add(geo('cone', 0.06, 0.16), spk, 0, 0.88, -0.92, -1.6);
      for (let k = 0; k < 4; k++) add(geo('cone', 0.05, 0.14), spk, 0, 1.52 - k * 0.1 + 0.08, -0.12 - k * 0.14 + 0.12, -0.5 - k * 0.2);
    },
    x_sombrero_estrellas(add, g) {
      add(geo('cyl', 1.15, 1.15, 0.05, 32), stdMat('#311b92'), 0, 0.82, 0);
      add(geo('cone', 0.62, 1.6), stdMat('#5e35b1', { roughness: 0.6 }), 0, 1.62, 0, -0.12);
      add(geo('cyl', 0.62, 0.64, 0.14, 32), stdMat('#ffd54f', { metalness: 0.5, roughness: 0.25, emissive: new THREE.Color('#a07800'), emissiveIntensity: 0.3 }), 0, 0.92, 0);
      add(geo('torus', 0.1, 0.035, 18, Math.PI * 1.3), stdMat('#ffe57f', { emissive: new THREE.Color('#ffd740'), emissiveIntensity: 1 }), 0, 2.38, -0.18, 0, 0, 0.6);
      for (let k = 0; k < 9; k++) { const a = k * 1.3, h = 1.1 + k * 0.13, r = 0.56 - k * 0.055; add(geo('dodeca', 0.045), stdMat('#fff59d', { emissive: new THREE.Color('#ffee58'), emissiveIntensity: 1.2 }), Math.cos(a) * r, h, Math.sin(a) * r - k * 0.02); }
      const p = new THREE.Group(); p.position.y = 1.35; g.add(p);
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, col = ['#ffee58', '#80d8ff', '#ff80ab'][k % 3], o = new THREE.Mesh(geo('dodeca', 0.09), stdMat(col, { emissive: new THREE.Color(col), emissiveIntensity: 1.4 })); o.position.set(Math.cos(a) * 0.95, Math.sin(k * 1.7) * 0.18, Math.sin(a) * 0.95); p.add(o); }
      g.userData.spin = p;
    },
    x_cerezo(add, g) {
      const pet = stdMat('#f8bbd0', { roughness: 0.5, emissive: new THREE.Color('#ff80ab'), emissiveIntensity: 0.12 }), pet2 = stdMat('#fce4ec', { roughness: 0.5 }), mid = stdMat('#ffeb3b', { roughness: 0.4 }), leaf = stdMat('#66bb6a', { roughness: 0.6 });
      add(geo('torus', 0.74, 0.035, 32), stdMat('#6d4c41'), 0, 0.86, 0, Math.PI / 2);
      for (let k = 0; k < 10; k++) {
        const a = k / 10 * TAU, fg = new THREE.Group(); fg.position.set(Math.cos(a) * 0.76, 0.9 + (k % 2) * 0.06, Math.sin(a) * 0.76); g.add(fg); fg.lookAt(Math.cos(a) * 3, 1.4, Math.sin(a) * 3);
        const sc = k % 2 ? 0.8 : 1;
        for (let q = 0; q < 5; q++) { const b = q / 5 * TAU, o = new THREE.Mesh(geo('sphere', 0.1 * sc), k % 3 ? pet : pet2); o.position.set(Math.cos(b) * 0.11 * sc, Math.sin(b) * 0.11 * sc, 0); o.scale.set(1, 1, 0.35); fg.add(o); }
        const c0 = new THREE.Mesh(geo('sphere', 0.045 * sc), mid); c0.position.z = 0.03; fg.add(c0);
        if (k % 2) add(geo('sphere', 0.07), leaf, Math.cos(a + 0.3) * 0.74, 0.84, Math.sin(a + 0.3) * 0.74, 0, -a, 0, 1.6, 0.4, 0.8);
      }
    },
    x_samurai(add, g) {
      const dk = stdMat('#263238', { metalness: 0.6, roughness: 0.35 }), red = stdMat('#b71c1c', { roughness: 0.5 }), gold = stdMat('#ffca28', { metalness: 0.5, roughness: 0.25, emissive: new THREE.Color('#a07800'), emissiveIntensity: 0.35 });
      add(geo('hemi', 1.07), dk, 0, 0.08, 0);
      for (let k = 0; k < 3; k++) add(geo('cyl', 1.08 + k * 0.08, 1.16 + k * 0.08, 0.12, 32, true), k % 2 ? dk : red, 0, 0.05 - k * 0.13, -0.05);
      add(geo('torus', 1.06, 0.04, 32, Math.PI), gold, 0, 0.12, 0, Math.PI / 2, 0, 0);
      for (const s of [-1, 1]) add(geo('cone', 0.07, 1.0), gold, s * 0.3, 1.45, 0.62, 0.35, 0, -s * 0.55);
      add(geo('dodeca', 0.13), gold, 0, 0.98, 0.9);
      add(geo('cone', 0.06, 0.22), red, 0, 1.12, 0.92);
    },
    x_arco_neon(add, g) {
      const cy = stdMat('#18ffff', { emissive: new THREE.Color('#00e5ff'), emissiveIntensity: 1.3, roughness: 0.3 }), pk = stdMat('#ff4081', { emissive: new THREE.Color('#ff4081'), emissiveIntensity: 1.4, roughness: 0.3 });
      add(geo('torus', 1.03, 0.05, 32, Math.PI), pk, 0, 0, 0);
      for (const s of [-1, 1]) { add(geo('cone', 0.32, 0.6), cy, s * 0.56, 1.05, 0, 0, 0, -s * 0.38); add(geo('cone', 0.18, 0.38), pk, s * 0.55, 1.0, 0.1, 0, 0, -s * 0.38); }
      const p = new THREE.Group(); p.position.y = 1.55; g.add(p);
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU, o = new THREE.Mesh(geo('sphere', 0.05), k % 2 ? cy : pk); o.position.set(Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5); p.add(o); }
      g.userData.spin = p;
    },
    x_atomo(add, g) {
      const p = new THREE.Group(); p.position.y = 1.72; g.add(p);
      const nuc = [[0, 0, 0], [0.09, 0.05, 0], [-0.08, 0.06, 0.04], [0.02, -0.08, 0.06], [-0.04, 0.0, -0.09], [0.06, -0.04, -0.07], [-0.07, -0.07, 0]];
      nuc.forEach((q, k) => { const o = new THREE.Mesh(geo('sphere', 0.085), stdMat(k % 2 ? '#e53935' : '#1e88e5', { roughness: 0.3 })); o.position.set(q[0], q[1], q[2]); p.add(o); });
      const rc = stdMat('#80deea', { emissive: new THREE.Color('#00e5ff'), emissiveIntensity: 1.1 }), ec = stdMat('#ffffff', { emissive: new THREE.Color('#b2ff59'), emissiveIntensity: 1.6 });
      for (let k = 0; k < 3; k++) { const rg = new THREE.Group(); rg.rotation.set(Math.PI / 2 + (k - 1) * 0.9, k * 0.6, 0); p.add(rg); const ring = new THREE.Mesh(geo('torus', 0.56, 0.018, 48), rc); rg.add(ring); const e = new THREE.Mesh(geo('sphere', 0.065), ec); e.position.set(Math.cos(k * 2.1) * 0.56, Math.sin(k * 2.1) * 0.56, 0); rg.add(e); }
      add(geo('cyl', 0.03, 0.05, 0.6), stdMat('#90a4ae', { metalness: 0.8, roughness: 0.3 }), 0, 1.15, 0);
      g.userData.spin = p;
    },
    x_fenix(add, g) {
      const cols = ['#fff176', '#ffd54f', '#ffb300', '#ff9800', '#ff5722', '#f4511e', '#e53935', '#c2185b'];
      add(geo('torus', 0.72, 0.06, 32), stdMat('#ffb300', { metalness: 0.5, roughness: 0.25, emissive: new THREE.Color('#a06000'), emissiveIntensity: 0.35 }), 0, 0.88, 0, Math.PI / 2);
      for (let k = 0; k < 8; k++) {
        const t = -1.0 + k * 0.28, h = 0.8 + 0.7 * (1 - Math.abs(t + 0.1)), col = cols[k];
        add(geo('cone', 0.15, h), stdMat(col, { emissive: new THREE.Color(col), emissiveIntensity: 1.1, roughness: 0.4 }), 0, 1.05 + Math.cos(t) * 0.35, Math.sin(t) * 0.6, -t * 0.95, 0, 0, 1, 1, 0.45);
      }
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) add(geo('cone', 0.11, 0.75 - k * 0.12), stdMat(cols[3 + k], { emissive: new THREE.Color(cols[3 + k]), emissiveIntensity: 1, roughness: 0.4 }), s * (0.6 + k * 0.08), 0.95 + k * 0.05, -0.3 - k * 0.1, -0.5, 0, -s * (0.9 + k * 0.2), 1, 1, 0.45);
    }
  };
  // modelos 3D de los gorros nuevos de la tienda
  const glowMat = (col, k) => stdMat(col, { emissive: new THREE.Color(col), emissiveIntensity: k == null ? 1 : k, roughness: 0.35 });
  Object.assign(EXHAT, {
    s_cupcake(add, g) {
      add(geo('cyl', 0.62, 0.46, 0.42, 24), stdMat('#ff8a65', { roughness: 0.7 }), 0, 1.08, 0);
      for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; add(geo('box', 0.04, 0.42, 0.06), stdMat('#ffccbc'), Math.cos(a) * 0.55, 1.08, Math.sin(a) * 0.55, 0, -a, 0); }
      for (let k = 0; k < 4; k++) add(geo('sphere', 0.62 - k * 0.13), stdMat('#f8bbd0', { roughness: 0.5 }), 0, 1.38 + k * 0.17, 0, 0, 0, 0, 1, 0.55, 1);
      add(geo('sphere', 0.13), stdMat('#d50000', { roughness: 0.15 }), 0, 2.05, 0); add(geo('cyl', 0.012, 0.012, 0.2), stdMat('#33691e'), 0.05, 2.2, 0, 0, 0, -0.4);
      const cols = ['#ffeb3b', '#40c4ff', '#69f0ae', '#e040fb', '#ffffff'];
      for (let k = 0; k < 22; k++) { const a = k * 2.4, r = 0.18 + (k % 5) * 0.09, y = 1.45 + (k % 4) * 0.13; add(geo('box', 0.03, 0.03, 0.1), stdMat(cols[k % 5]), Math.cos(a) * r, y + 0.1 - r * 0.25, Math.sin(a) * r, k, k * 2, 0); }
    },
    s_sushi(add, g) {
      add(geo('box', 1.2, 0.36, 0.62), stdMat('#fafafa', { roughness: 0.9 }), 0, 1.05, 0);
      add(geo('box', 1.32, 0.16, 0.7), stdMat('#ff7043', { roughness: 0.4 }), 0, 1.3, 0, 0, 0, 0.05);
      for (let k = 0; k < 4; k++) add(geo('box', 0.06, 0.17, 0.72), stdMat('#ffccbc', { roughness: 0.4 }), -0.45 + k * 0.3, 1.31, 0, 0, 0, 0.05);
      add(geo('box', 0.22, 0.56, 0.74), stdMat('#1b3d1b', { roughness: 0.8 }), 0, 1.12, 0);
      for (let k = 0; k < 7; k++) add(geo('sphere', 0.035), stdMat('#ff5722', { roughness: 0.2 }), -0.3 + k * 0.1, 1.42, (k % 2) * 0.1 - 0.05);
    },
    s_girasol(add, g) {
      add(geo('cyl', 0.05, 0.06, 0.5), stdMat('#558b2f'), 0, 1.15, 0);
      for (const s of [-1, 1]) add(geo('sphere', 0.14), stdMat('#7cb342'), s * 0.18, 1.12, 0, 0, 0, s * 0.6, 1.5, 0.35, 0.8);
      const fg = new THREE.Group(); fg.position.set(0, 1.62, 0.05); fg.rotation.x = -0.3; g.add(fg);
      for (let ring = 0; ring < 2; ring++) for (let k = 0; k < 14; k++) { const a = k / 14 * TAU + ring * 0.22, o = new THREE.Mesh(geo('sphere', 0.13), stdMat(ring ? '#ffca28' : '#ffeb3b', { roughness: 0.5 })); o.position.set(Math.cos(a) * (0.4 - ring * 0.04), Math.sin(a) * (0.4 - ring * 0.04), -0.02 * ring); o.rotation.z = a; o.scale.set(1.6, 0.5, 0.25); fg.add(o); }
      const c = new THREE.Mesh(geo('sphere', 0.27), stdMat('#5d4037', { roughness: 0.9 })); c.scale.set(1, 1, 0.4); c.position.z = 0.04; fg.add(c);
      for (let k = 0; k < 18; k++) { const a = k * 2.4, r = 0.05 + (k / 18) * 0.2, o = new THREE.Mesh(geo('sphere', 0.025), stdMat('#3e2723')); o.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.14); fg.add(o); }
    },
    s_rana(add, g) {
      const gr = stdMat('#66bb6a', { roughness: 0.45 }), lt = stdMat('#c5e1a5', { roughness: 0.6 });
      add(geo('sphere', 0.45), gr, 0, 1.2, 0, 0, 0, 0, 1.15, 0.75, 1);
      add(geo('sphere', 0.34), lt, 0, 1.15, 0.18, 0, 0, 0, 1, 0.6, 0.7);
      for (const s of [-1, 1]) {
        add(geo('sphere', 0.17), gr, s * 0.24, 1.55, 0.12); add(geo('sphere', 0.11), stdMat('#ffffff', { roughness: 0.2 }), s * 0.25, 1.6, 0.22); add(geo('sphere', 0.06), stdMat('#111'), s * 0.25, 1.61, 0.31);
        add(geo('sphere', 0.13), gr, s * 0.42, 0.98, 0.25, 0, 0, 0, 1.4, 0.5, 1.2);
        add(geo('sphere', 0.07), stdMat('#f48fb1', { roughness: 0.5 }), s * 0.3, 1.32, 0.42, 0, 0, 0, 1, 0.6, 0.4);
      }
      add(geo('torus', 0.16, 0.025, 16, Math.PI), stdMat('#33691e'), 0, 1.3, 0.43, 0, 0, Math.PI);
      add(geo('cyl', 0.2, 0.2, 0.05, 24), stdMat('#ffd54f', { metalness: 0.5, roughness: 0.25, emissive: new THREE.Color('#a07800'), emissiveIntensity: 0.3 }), 0, 1.72, 0);
      for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; add(geo('cone', 0.05, 0.14), stdMat('#ffd54f', { metalness: 0.5, roughness: 0.25, emissive: new THREE.Color('#a07800'), emissiveIntensity: 0.3 }), Math.cos(a) * 0.17, 1.82, Math.sin(a) * 0.17); }
    },
    s_helado(add, g) {
      add(geo('cone', 0.32, 0.8), stdMat('#d7a35a', { roughness: 0.8 }), 0, 1.15, 0, Math.PI);
      for (let k = 0; k < 6; k++) add(geo('torus', 0.3 - k * 0.04, 0.012, 20), stdMat('#a1772f'), 0, 1.45 - k * 0.12, 0, Math.PI / 2);
      const sc = [['#f8bbd0', 1.6], ['#fff9c4', 1.95], ['#8d6e63', 2.28]];
      sc.forEach(([col, y], k) => { add(geo('sphere', 0.36 - k * 0.03), stdMat(col, { roughness: 0.6 }), 0, y, 0); for (let q = 0; q < 8; q++) { const a = q / 8 * TAU; add(geo('sphere', 0.07), stdMat(col, { roughness: 0.6 }), Math.cos(a) * (0.33 - k * 0.03), y - 0.2, Math.sin(a) * (0.33 - k * 0.03)); } });
      add(geo('sphere', 0.1), stdMat('#d50000', { roughness: 0.15 }), 0, 2.6, 0);
      const cols = ['#ff4081', '#40c4ff', '#ffeb3b', '#69f0ae']; for (let k = 0; k < 16; k++) { const a = k * 2.3, y = 1.75 + (k % 6) * 0.1; add(geo('box', 0.025, 0.025, 0.08), stdMat(cols[k % 4]), Math.cos(a) * 0.34, y, Math.sin(a) * 0.34, k, k, 0); }
    },
    s_pinguino(add, g) {
      const bk = stdMat('#263238', { roughness: 0.5 }), wh = stdMat('#ffffff', { roughness: 0.6 }), or = stdMat('#ff9800', { roughness: 0.4 });
      add(geo('sphere', 0.42), bk, 0, 1.3, 0, 0, 0, 0, 1, 1.15, 0.95);
      add(geo('sphere', 0.33), wh, 0, 1.25, 0.12, 0, 0, 0, 1, 1.1, 0.85);
      add(geo('sphere', 0.3), bk, 0, 1.85, 0.03);
      add(geo('sphere', 0.21), wh, 0, 1.82, 0.14, 0, 0, 0, 1, 0.9, 0.8);
      for (const s of [-1, 1]) { add(geo('sphere', 0.05), stdMat('#111'), s * 0.09, 1.9, 0.29); add(geo('sphere', 0.018), wh, s * 0.08, 1.92, 0.33); add(geo('sphere', 0.15), bk, s * 0.4, 1.3, 0, 0, 0, s * 0.4, 0.4, 1.5, 0.8); add(geo('sphere', 0.1), or, s * 0.15, 0.95, 0.22, 0, 0, 0, 1, 0.4, 1.6); add(geo('sphere', 0.05), stdMat('#f48fb1'), s * 0.17, 1.78, 0.27); }
      add(geo('cone', 0.06, 0.14), or, 0, 1.82, 0.36, Math.PI / 2);
      add(geo('torus', 0.25, 0.06, 20), stdMat('#e53935', { roughness: 0.7 }), 0, 1.6, 0.02, Math.PI / 2);
      add(geo('box', 0.12, 0.3, 0.05), stdMat('#e53935', { roughness: 0.7 }), 0.15, 1.45, 0.26, 0, 0, 0.2);
    },
    s_abeto(add, g) {
      const tr = stdMat('#2e7d32', { roughness: 0.7 });
      add(geo('cyl', 0.08, 0.1, 0.25), stdMat('#5d4037'), 0, 0.95, 0);
      for (let k = 0; k < 4; k++) add(geo('cone', 0.62 - k * 0.13, 0.5), tr, 0, 1.2 + k * 0.3, 0);
      const cols = ['#ff1744', '#ffea00', '#00e5ff', '#e040fb', '#76ff03'];
      for (let k = 0; k < 26; k++) { const t = k / 26, y = 1.05 + t * 1.05, r = 0.55 - t * 0.45, a = k * 2.2; add(geo('sphere', 0.04), glowMat(cols[k % 5], 1.6), Math.cos(a) * r, y, Math.sin(a) * r); }
      add(geo('dodeca', 0.14), glowMat('#ffd740', 1.5), 0, 2.38, 0);
    },
    s_castillo(add, g) {
      const st = stdMat('#eceff1', { roughness: 0.8 }), rf = stdMat('#5c6bc0', { roughness: 0.5 });
      add(geo('cyl', 0.62, 0.62, 0.45, 8), st, 0, 1.05, 0);
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; add(geo('box', 0.14, 0.12, 0.14), st, Math.cos(a) * 0.58, 1.32, Math.sin(a) * 0.58, 0, -a, 0); }
      for (const p of [[-0.4, 0.3], [0.4, 0.3], [0, -0.42]]) { add(geo('cyl', 0.16, 0.16, 0.75, 12), st, p[0], 1.45, p[1]); add(geo('cone', 0.21, 0.4), rf, p[0], 2.02, p[1]); add(geo('box', 0.01, 0.12, 0.18), stdMat('#e53935'), p[0], 2.3, p[1] + 0.09); add(geo('cyl', 0.008, 0.008, 0.2), stdMat('#9e9e9e'), p[0], 2.28, p[1]); }
      add(geo('box', 0.2, 0.26, 0.05), stdMat('#6d4c41'), 0, 0.95, 0.6);
      for (const s of [-1, 1]) add(geo('box', 0.08, 0.12, 0.03), glowMat('#ffe082', 0.9), s * 0.3, 1.1, 0.57);
    },
    s_faro(add, g) {
      for (let k = 0; k < 5; k++) add(geo('cyl', 0.34 - k * 0.04, 0.38 - k * 0.04, 0.22, 20), stdMat(k % 2 ? '#e53935' : '#fafafa', { roughness: 0.5 }), 0, 1.0 + k * 0.22, 0);
      add(geo('cyl', 0.2, 0.2, 0.22, 16), stdMat('#fff59d', { transparent: true, opacity: 0.7, emissive: new THREE.Color('#ffeb3b'), emissiveIntensity: 1.4 }), 0, 2.2, 0);
      add(geo('cone', 0.26, 0.24), stdMat('#c62828'), 0, 2.43, 0);
      add(geo('torus', 0.24, 0.02, 20), stdMat('#212121'), 0, 2.09, 0, Math.PI / 2);
      const p = new THREE.Group(); p.position.y = 2.2; g.add(p);
      for (const s of [-1, 1]) { const b = new THREE.Mesh(geo('cone', 0.22, 1.2), stdMat('#fff9c4', { transparent: true, opacity: 0.3, emissive: new THREE.Color('#ffee58'), emissiveIntensity: 1, depthWrite: false })); b.rotation.z = s * Math.PI / 2; b.position.x = s * 0.7; p.add(b); }
      g.userData.spin = p;
    },
    s_cohete(add, g) {
      add(geo('cyl', 0.24, 0.28, 0.8, 20), stdMat('#eceff1', { metalness: 0.4, roughness: 0.3 }), 0, 1.45, 0);
      add(geo('cone', 0.24, 0.45), stdMat('#e53935', { roughness: 0.4 }), 0, 2.07, 0);
      add(geo('cyl', 0.1, 0.1, 0.04, 16), stdMat('#4fc3f7', { emissive: new THREE.Color('#4fc3f7'), emissiveIntensity: 0.8 }), 0, 1.6, 0.25, Math.PI / 2);
      add(geo('torus', 0.11, 0.025, 16), stdMat('#9e9e9e', { metalness: 0.8, roughness: 0.3 }), 0, 1.6, 0.26);
      for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; add(geo('box', 0.04, 0.32, 0.26), stdMat('#e53935'), Math.cos(a) * 0.28, 1.15, Math.sin(a) * 0.28, 0, -a + Math.PI / 2, 0); }
      add(geo('cone', 0.2, 0.5), glowMat('#ffab00', 1.6), 0, 0.85, 0, Math.PI);
      add(geo('cone', 0.12, 0.35), glowMat('#fff59d', 2), 0, 0.88, 0, Math.PI);
    },
    s_carrusel(add, g) {
      add(geo('cyl', 0.72, 0.72, 0.08, 32), stdMat('#ffd54f', { metalness: 0.4, roughness: 0.3 }), 0, 0.88, 0);
      add(geo('cone', 0.8, 0.45, 16), stdMat('#ec407a', { roughness: 0.5 }), 0, 1.85, 0);
      for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; add(geo('sphere', 0.04), glowMat(k % 2 ? '#fff59d' : '#ff80ab', 1.3), Math.cos(a) * 0.78, 1.63, Math.sin(a) * 0.78); }
      add(geo('cyl', 0.05, 0.05, 0.9), stdMat('#ffd54f', { metalness: 0.6, roughness: 0.3 }), 0, 1.3, 0);
      const p = new THREE.Group(); p.position.y = 0.92; g.add(p);
      const hc = ['#ffffff', '#81d4fa', '#f8bbd0', '#fff59d'];
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU, x = Math.cos(a) * 0.52, z = Math.sin(a) * 0.52;
        const pole = new THREE.Mesh(geo('cyl', 0.018, 0.018, 0.74), stdMat('#ffd54f', { metalness: 0.6, roughness: 0.3 })); pole.position.set(x, 0.37, z); p.add(pole);
        const h = new THREE.Group(); h.position.set(x, 0.3 + (k % 2) * 0.1, z); h.rotation.y = -a; p.add(h);
        const m = stdMat(hc[k], { roughness: 0.4 });
        const body = new THREE.Mesh(geo('sphere', 0.1), m); body.scale.set(1, 0.7, 1.7); h.add(body);
        const head = new THREE.Mesh(geo('sphere', 0.06), m); head.position.set(0, 0.11, 0.17); h.add(head);
        const mane = new THREE.Mesh(geo('sphere', 0.035), stdMat('#ff7043')); mane.position.set(0, 0.15, 0.13); h.add(mane); }
      g.userData.spin = p;
    },
    s_medusa(add, g) {
      const m = stdMat('#ea80fc', { transparent: true, opacity: 0.6, emissive: new THREE.Color('#e040fb'), emissiveIntensity: 0.9, roughness: 0.1, depthWrite: false });
      add(geo('hemi', 0.55), m, 0, 1.45, 0, 0, 0, 0, 1, 0.75, 1);
      add(geo('sphere', 0.25), glowMat('#ff80ab', 1.2), 0, 1.5, 0, 0, 0, 0, 1, 0.6, 1);
      for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, r = 0.4; for (let q = 0; q < 5; q++) add(geo('sphere', 0.05 - q * 0.006), stdMat(q % 2 ? '#b388ff' : '#ff80ab', { transparent: true, opacity: 0.75, emissive: new THREE.Color('#e040fb'), emissiveIntensity: 0.8 }), Math.cos(a) * (r - q * 0.02) + Math.sin(q * 1.3 + k) * 0.05, 1.42 - q * 0.12, Math.sin(a) * (r - q * 0.02)); }
      for (const s of [-1, 1]) { add(geo('sphere', 0.05), stdMat('#311b92'), s * 0.15, 1.6, 0.42); add(geo('sphere', 0.018), stdMat('#ffffff'), s * 0.14, 1.62, 0.46); }
    },
    s_geoda(add, g) {
      add(geo('dodeca', 0.4), stdMat('#5d4037', { roughness: 0.9 }), 0, 1.15, 0, 0, 0, 0, 1.2, 0.6, 1.2);
      const cols = ['#b388ff', '#7c4dff', '#ea80fc', '#82b1ff', '#ffffff'];
      for (let k = 0; k < 13; k++) { const a = k * 2.4, r = (k % 4) * 0.12, h = 0.3 + ((k * 7) % 5) * 0.12; add(geo('cone', 0.07 + (k % 3) * 0.02, h), stdMat(cols[k % 5], { transparent: true, opacity: 0.85, roughness: 0.05, emissive: new THREE.Color(cols[k % 5]), emissiveIntensity: 0.7 }), Math.cos(a) * r, 1.3 + h / 2, Math.sin(a) * r, Math.sin(a) * r * 0.9, 0, -Math.cos(a) * r * 0.9); }
      const p = new THREE.Group(); p.position.y = 1.9; g.add(p);
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, o = new THREE.Mesh(geo('dodeca', 0.05), glowMat(cols[k % 4], 1.6)); o.position.set(Math.cos(a) * 0.55, Math.sin(k * 2) * 0.1, Math.sin(a) * 0.55); p.add(o); }
      g.userData.spin = p;
    },
    s_luna(add, g) {
      add(geo('torus', 0.38, 0.14, 24, Math.PI * 1.25), glowMat('#fff59d', 0.8), 0, 1.72, 0, 0, 0, 0.9);
      for (const s of [-1, 1]) add(geo('sphere', 0.03), stdMat('#5d4037'), 0.03 + s * 0.05, 1.86, 0.15);
      const p = new THREE.Group(); p.position.y = 1.55; g.add(p);
      for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, o = new THREE.Mesh(geo('dodeca', 0.06 + (k % 3) * 0.02), glowMat(['#ffffff', '#fff59d', '#80d8ff'][k % 3], 1.6)); o.position.set(Math.cos(a) * 0.82, Math.sin(k * 1.9) * 0.25, Math.sin(a) * 0.82); p.add(o); }
      const sp = new THREE.Mesh(geo('cyl', 0.02, 0.02, 0.45), stdMat('#b0bec5', { metalness: 0.6, roughness: 0.3 })); sp.position.set(0, -0.4, 0); p.add(sp);
      add(geo('cyl', 0.12, 0.16, 0.08, 16), stdMat('#7986cb'), 0, 1.0, 0);
      g.userData.spin = p;
    },
    s_nubearco(add, g) {
      const cl = stdMat('#ffffff', { roughness: 0.95, emissive: new THREE.Color('#e3f2fd'), emissiveIntensity: 0.2 });
      for (const q of [[-0.55, 1.0, 0, 0.3], [-0.3, 1.1, 0.05, 0.34], [0, 1.05, 0, 0.36], [0.32, 1.1, 0.03, 0.33], [0.58, 1.0, 0, 0.28], [0, 1.25, -0.1, 0.3]]) add(geo('sphere', q[3]), cl, q[0], q[1], q[2]);
      const cols = ['#ff1744', '#ff9100', '#ffea00', '#00e676', '#2979ff', '#d500f9'];
      cols.forEach((col, k) => add(geo('torus', 0.72 - k * 0.07, 0.04, 40, Math.PI), glowMat(col, 0.7), 0, 1.15, -0.05));
      for (let k = 0; k < 6; k++) add(geo('dodeca', 0.04), glowMat('#fffde7', 1.5), -0.8 + k * 0.32, 1.95 - Math.abs(k - 2.5) * 0.12, 0.2);
    },
    s_ovni(add, g) {
      const p = new THREE.Group(); p.position.y = 1.65; g.add(p);
      const met = stdMat('#b0bec5', { metalness: 0.7, roughness: 0.25 });
      const disk = new THREE.Mesh(geo('sphere', 0.75), met); disk.scale.set(1, 0.22, 1); p.add(disk);
      const dome = new THREE.Mesh(geo('hemi', 0.36), stdMat('#80deea', { transparent: true, opacity: 0.55, roughness: 0.05, emissive: new THREE.Color('#00e5ff'), emissiveIntensity: 0.4 })); dome.position.y = 0.1; p.add(dome);
      const al = new THREE.Mesh(geo('sphere', 0.14), stdMat('#76ff03', { roughness: 0.5 })); al.position.y = 0.2; p.add(al);
      for (const s of [-1, 1]) { const e = new THREE.Mesh(geo('sphere', 0.04), stdMat('#111')); e.position.set(s * 0.05, 0.24, 0.12); p.add(e); }
      for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, l = new THREE.Mesh(geo('sphere', 0.05), glowMat(['#ff1744', '#ffea00', '#00e5ff', '#76ff03', '#e040fb'][k % 5], 1.8)); l.position.set(Math.cos(a) * 0.68, -0.02, Math.sin(a) * 0.68); p.add(l); }
      add(geo('cone', 0.5, 0.7, 20), stdMat('#ccff90', { transparent: true, opacity: 0.25, emissive: new THREE.Color('#b2ff59'), emissiveIntensity: 0.8, depthWrite: false }), 0, 1.25, 0);
      g.userData.spin = p;
    },
    s_hielo(add, g) {
      const ice = stdMat('#e1f5fe', { transparent: true, opacity: 0.8, roughness: 0.03, metalness: 0.2, emissive: new THREE.Color('#81d4fa'), emissiveIntensity: 0.6 });
      add(geo('torus', 0.72, 0.07, 36), ice, 0, 0.9, 0, Math.PI / 2);
      for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, h = 0.35 + (k % 3 === 0 ? 0.55 : (k % 2 ? 0.15 : 0.3)); add(geo('cone', 0.1, h), ice, Math.cos(a) * 0.7, 0.92 + h / 2, Math.sin(a) * 0.7, Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15); }
      const p = new THREE.Group(); p.position.y = 1.75; g.add(p);
      for (let k = 0; k < 3; k++) { const fl = new THREE.Group(); fl.rotation.y = k / 3 * TAU; fl.position.set(Math.cos(k / 3 * TAU) * 0.45, Math.sin(k) * 0.1, Math.sin(k / 3 * TAU) * 0.45); p.add(fl); for (let q = 0; q < 6; q++) { const arm = new THREE.Mesh(geo('box', 0.03, 0.22, 0.03), glowMat('#e1f5fe', 1.4)); arm.rotation.z = q / 6 * TAU; arm.position.set(Math.sin(q / 6 * TAU) * -0.11, Math.cos(q / 6 * TAU) * 0.11, 0); fl.add(arm); } }
      add(geo('dodeca', 0.16), stdMat('#ffffff', { roughness: 0.02, emissive: new THREE.Color('#b3e5fc'), emissiveIntensity: 1.2 }), 0, 1.92, 0.62);
      g.userData.spin = p;
    },
    s_pavo(add, g) {
      const cols = ['#00897b', '#00acc1', '#1e88e5', '#43a047'];
      for (let k = 0; k < 13; k++) { const t = (k / 12 - 0.5) * 2.3, len = 1.05;
        const f = new THREE.Group(); f.position.set(0, 1.0, -0.45); f.rotation.set(-0.35, 0, t); g.add(f);
        const st = new THREE.Mesh(geo('cyl', 0.012, 0.02, len), stdMat('#c0ca33')); st.position.y = len / 2; f.add(st);
        const v = new THREE.Mesh(geo('sphere', 0.16), stdMat(cols[k % 4], { roughness: 0.4, emissive: new THREE.Color(cols[k % 4]), emissiveIntensity: 0.25 })); v.position.y = len - 0.05; v.scale.set(0.8, 1.4, 0.2); f.add(v);
        const e1 = new THREE.Mesh(geo('sphere', 0.08), stdMat('#ffd54f', { emissive: new THREE.Color('#ffb300'), emissiveIntensity: 0.4 })); e1.position.set(0, len, 0.03); e1.scale.set(1, 1.2, 0.2); f.add(e1);
        const e2 = new THREE.Mesh(geo('sphere', 0.05), stdMat('#1a237e', { emissive: new THREE.Color('#304ffe'), emissiveIntensity: 0.6 })); e2.position.set(0, len, 0.05); e2.scale.set(1, 1.2, 0.2); f.add(e2); }
      add(geo('sphere', 0.2), stdMat('#1565c0', { roughness: 0.3 }), 0, 1.22, -0.1, 0, 0, 0, 1, 1.4, 1);
      add(geo('sphere', 0.13), stdMat('#1565c0', { roughness: 0.3 }), 0, 1.55, 0.02);
      for (let k = 0; k < 3; k++) add(geo('sphere', 0.03), stdMat('#1e88e5', { emissive: new THREE.Color('#40c4ff'), emissiveIntensity: 0.6 }), -0.06 + k * 0.06, 1.78, 0);
      add(geo('cone', 0.03, 0.08), stdMat('#ffb300'), 0, 1.54, 0.16, Math.PI / 2);
    },
    s_sol(add, g) {
      add(geo('torus', 0.72, 0.06, 32), stdMat('#ffb300', { metalness: 0.5, roughness: 0.25, emissive: new THREE.Color('#a06000'), emissiveIntensity: 0.4 }), 0, 0.9, 0, Math.PI / 2);
      const p = new THREE.Group(); p.position.set(0, 1.75, -0.1); g.add(p);
      const core = new THREE.Mesh(geo('sphere', 0.32), glowMat('#ffeb3b', 1.5)); p.add(core);
      for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, r = new THREE.Mesh(geo('cone', 0.07, k % 2 ? 0.35 : 0.55), glowMat(k % 2 ? '#ff9100' : '#ffd740', 1.6)); r.position.set(Math.cos(a) * (0.42 + (k % 2 ? 0.05 : 0.12)), Math.sin(a) * (0.42 + (k % 2 ? 0.05 : 0.12)), 0); r.rotation.z = a - Math.PI / 2; p.add(r); }
      for (const s of [-1, 1]) { const e = new THREE.Mesh(geo('sphere', 0.04), stdMat('#5d4037')); e.position.set(s * 0.1, 0.06, 0.29); p.add(e); }
      const sm = new THREE.Mesh(geo('torus', 0.1, 0.02, 12, Math.PI), stdMat('#5d4037')); sm.position.set(0, -0.06, 0.29); sm.rotation.z = Math.PI; p.add(sm);
      g.userData.spinZ = p;
    },
    s_imperial(add, g) {
      const gold = stdMat('#ffd54f', { metalness: 0.55, roughness: 0.2, emissive: new THREE.Color('#a07800'), emissiveIntensity: 0.45 });
      add(geo('hemi', 0.66), stdMat('#880e4f', { roughness: 0.85 }), 0, 1.0, 0, 0, 0, 0, 1, 0.85, 1);
      add(geo('cyl', 0.76, 0.76, 0.32, 32, true), gold, 0, 1.02, 0);
      add(geo('torus', 0.76, 0.06, 36), stdMat('#ffffff', { roughness: 1 }), 0, 0.86, 0, Math.PI / 2);
      for (let k = 0; k < 40; k++) { const a = k / 40 * TAU; add(geo('sphere', 0.02), stdMat('#212121'), Math.cos(a) * 0.82, 0.86 + (k % 2) * 0.03, Math.sin(a) * 0.82); }
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, col = ['#e53935', '#1e88e5', '#43a047', '#8e24aa'][k % 4];
        add(geo('torus', 0.36, 0.03, 20, Math.PI), gold, Math.cos(a) * 0.38, 1.12, Math.sin(a) * 0.38, 0, -a + Math.PI / 2, 0, 1, 1.2, 1);
        add(geo('dodeca', 0.075), stdMat(col, { roughness: 0.05, emissive: new THREE.Color(col), emissiveIntensity: 0.7 }), Math.cos(a) * 0.77, 1.02, Math.sin(a) * 0.77);
        add(geo('sphere', 0.05), stdMat('#fafafa', { roughness: 0.1 }), Math.cos(a + 0.39) * 0.76, 1.2, Math.sin(a + 0.39) * 0.76); }
      add(geo('sphere', 0.14), gold, 0, 1.62, 0);
      add(geo('box', 0.06, 0.32, 0.06), gold, 0, 1.85, 0); add(geo('box', 0.22, 0.06, 0.06), gold, 0, 1.9, 0);
      const p = new THREE.Group(); p.position.y = 1.45; g.add(p);
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, col = ['#ff80ab', '#80d8ff', '#b9f6ca', '#ffff8d'][k % 4], o = new THREE.Mesh(geo('dodeca', 0.07), glowMat(col, 1.8)); o.position.set(Math.cos(a) * 1.05, Math.sin(k * 1.3) * 0.15, Math.sin(a) * 1.05); p.add(o); }
      g.userData.spin = p;
    }
  });
  const DAILY = [50, 75, 100, 125, 150, 200, 300];
  const WHEEL = [25, 250, 150, 100, 75, 50, 50, 25];

