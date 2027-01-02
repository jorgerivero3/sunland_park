// "What's new": the list of recent changes, opened from the front door or the menu. A dot on its button, and on the map button inside, stays until the list
// has been opened since the last entry was added. Whoever changes something people would notice adds it here, on top, with its Spanish right beside it.
// [title, título, text, texto, how to get there (optional), when that works (optional)]
const NYENOW = () => NYE.on, NEWS = {
  on: false, from: null, key: 'spm-news', days: [
    ['January 1', '1 de enero', [
      ['Softer hands', 'Manos más suaves', 'Everyone in the mall has rounder hands with real fingers, and so do you when you hold a snack or paint your nails.', 'Todos en el mall tienen manos más redondas, con dedos de verdad, y tú también cuando llevas algo de comer o te pintas las uñas.'],
      ['High fives that land', 'Choques de manos que sí chocan', 'The two of you turn to each other, open your hands and meet palm to palm.', 'Los dos se voltean a ver, abren la mano y chocan palma con palma.'],
      ['Honk the horn', 'Toca el claxon', 'Get in any parked car and hold the horn button, or H on a keyboard. Everyone in the lots can hear you, and the traffic honks if you block it.', 'Súbete a cualquier carro estacionado y mantén presionado el botón del claxon, o la H en el teclado. Todos en el estacionamiento te oyen, y los otros carros pitan si les estorbas.', () => newsDoor('Food court entrance')],
      ['Opens faster', 'Abre más rápido', 'The mall takes less time to open, most of all on slower phones.', 'El mall tarda menos en abrir, sobre todo en teléfonos más lentos.'],
      ['One public mall', 'Un solo mall público', 'Everyone who walks into the public mall is in the same one now. Before, friends could end up in separate ones.', 'Todos los que entran al mall público están ahora en el mismo. Antes, los amigos podían terminar en malls separados.'],
      ['Fountains in Center court', 'Fuentes en Center court', 'The two pools and the walkway between them are turned, like the ones in Dillard’s court.', 'Las dos fuentes y el camino entre ellas están giradas, como las de la plaza de Dillard’s.', () => goSpot(1, -59.5, 16, -73.5, 16)],
    ]],
    ['December 31', '31 de diciembre', [
      ['Fountains in Dillard’s court', 'Fuentes en la plaza de Dillard’s', 'The fountains run the way photos from 2018 show them, under a dome with pink panels.', 'Las fuentes corren como se ven en fotos de 2018, bajo una cúpula con paneles rosas.', () => goSpot(1, 13, -50, 13, -64)],
      ['A rock band by FYE', 'Una banda de rock junto a FYE', 'Dust Advisory plays on the lower level from 4 PM to 2 AM, mall time. There’s a dance floor in front of the stage.', 'Dust Advisory toca en la planta baja de 4 PM a 2 AM, hora del mall. Hay una pista de baile frente al escenario.', () => goToRock()],
      ['A New Year’s party by Sears', 'Una fiesta de Año Nuevo junto a Sears', 'A DJ, a floor that lights up and people dancing, from 8 PM to 4 AM, mall time. It’s here through January 1.', 'Un DJ, un piso que se ilumina y gente bailando, de 8 PM a 4 AM, hora del mall. Se queda hasta el 1 de enero.', () => goToDj(), NYENOW],
      ['A way to the ball drop', 'Cómo llegar a la esfera', 'From 10:30 PM, mall time, a button takes you to the ball in the food court. Through January 1 it drops at every mall midnight, once every 24 minutes.', 'Desde las 10:30 PM, hora del mall, un botón te lleva a la esfera del food court. Hasta el 1 de enero baja cada medianoche del mall, una vez cada 24 minutos.', () => goToDrop(), NYENOW],
      ['The mirror wall', 'La pared de espejos', 'It’s back under the escalator near EB Games, with massage chairs along it.', 'Está de vuelta bajo la escalera eléctrica cerca de EB Games, con sillones de masaje a lo largo.', () => goSpot(0, 21, 1.2, 16.6, -2.6)],
      ['A plaza under the food court', 'Una plaza debajo del food court', 'The glass stands are gone, and the sunken court is an open plaza again.', 'Ya no están los puestos de vidrio, y el patio hundido vuelve a ser una plaza abierta.', () => goSpot(0, 10, 16, 10, 6)],
      ['Run on a phone', 'Corre en el teléfono', 'Push your left thumb well past the edge of the circle.', 'Empuja el pulgar izquierdo mucho más allá del borde del círculo.'],
    ]],
    ['December 30', '30 de diciembre', [
      ['New Year’s Eve at the mall', 'Año Nuevo en el mall', 'The halls are decorated through January 1. Waiters bring champagne and sparkling juice from 8 PM to 4 AM, mall time, and you can clink glasses with people.', 'Los pasillos están decorados hasta el 1 de enero. Los meseros traen champaña y jugo espumoso de 8 PM a 4 AM, hora del mall, y puedes brindar con la gente.', () => goToParty(), NYENOW],
      ['A mariachi in the food court', 'Un mariachi en el food court', 'Seven musicians play from 8 PM to 4 AM, mall time. You can hear them down the halls.', 'Siete músicos tocan de 8 PM a 4 AM, hora del mall. Se oyen por los pasillos.', () => goToMariachi()],
      ['Dance and jump', 'Baila y salta', 'Tap the dancer or the arrow, or press G or Space. You can even jump over a railing to the level below.', 'Toca el bailarín o la flecha, o presiona G o Espacio. Hasta puedes saltar un barandal a la planta baja.'],
      ['The Sidewalk Artist', 'The Sidewalk Artist', 'A real short film by David Velez and Brandon Rivera, on Screen 1. Everybody in the room sees the same moment.', 'Un cortometraje real de David Velez y Brandon Rivera, en la sala 1. Todos en la sala ven el mismo momento.', () => goSpot(1, 41, 38, 50, 38)],
      ['A new layout for the movie theater', 'El cine, mejor acomodado', 'You pass the box office, the ticket taker and the snack bar on your way to the six screens.', 'Pasas por la taquilla, la entrada y la dulcería antes de llegar a las seis salas.', () => goSpot(1, 41, 38, 50, 38)],
      ['Hot air balloons', 'Globos aerostáticos', 'Stand on the green mat in the food court lot and see the mall and the borderland from above. They fly while the stores are open.', 'Párate en el tapete verde del estacionamiento del food court y mira el mall y la frontera desde arriba. Vuelan mientras las tiendas están abiertas.', () => goToBalloon()],
      ['The carnival', 'El carnaval', 'Rides, darts and corn dogs in the food court lot, from 3 PM to 11 PM, mall time.', 'Juegos mecánicos, dardos y corn dogs en el estacionamiento del food court, de 3 PM a 11 PM, hora del mall.', () => goToFair()],
      ['The main entrance', 'La entrada principal', 'The front with the horse was rebuilt from a 2018 photo.', 'El frente con el caballo se rehízo a partir de una foto de 2018.', () => newsDoor('Main entrance')],
      ['Toys R Us', 'Toys R Us', 'Its colors, its letters and a giraffe out front.', 'Con sus colores, sus letras y una jirafa al frente.', () => newsDoor('Toys R Us')],
      ['Two rows of doors', 'Dos filas de puertas', 'Every entrance has the space between the doors that kept the cool air in.', 'Cada entrada tiene el espacio entre las puertas que guardaba el aire fresco.', () => newsDoor('Food court entrance')],
      ['Body shapes and new faces', 'Cuerpos y caras nuevas', 'Pick a build under your look. Everybody’s face was redrawn, in every skin tone.', 'Elige un cuerpo al cambiar tu estilo. Todas las caras se dibujaron de nuevo, en todos los tonos de piel.'],
      ['Ear piercing at Claire’s', 'Perforaciones en Claire’s', 'Sit down, pick your studs and the attendant gets the piercing gun.', 'Siéntate, elige tus aretes y la encargada va por la pistola.', () => newsStore('Claire')],
      ['A black and silver Spurs jersey', 'Un jersey negro y plata de los Spurs', 'Try it on at Unique Sports.', 'Pruébatelo en Unique Sports.', () => newsStore('Unique Sports')],
      ['Share a bite', 'Comparte un bocado', 'With food in your hand, offer some to whoever is in front of you.', 'Con comida en la mano, ofrécele a quien tengas enfrente.'],
      ['Cash machines gone wild', 'Cajeros fuera de control', 'Use one and see how much money comes out.', 'Usa uno y mira cuánto dinero sale.'],
      ['The couple in matching shirts', 'La pareja de las camisetas iguales', 'They lose each other at noon, mall time. Help them find their way back.', 'Se pierden al mediodía, hora del mall. Ayúdalos a encontrarse.', () => goToPair()],
      ['The mall in Spanish', 'El mall en español', 'Switch the menus to Español at the front door or in the menu.', 'Cambia los menús a español en la pantalla de inicio o en el menú.'],
    ]],
    ['December 29', '29 de diciembre', [
      ['Ooh La La', 'Ooh La La', 'It’s a Mexican candy store now. Fill a bag, unwrap a mazapán or break the piñata.', 'Ahora es una dulcería mexicana. Llena una bolsa, abre un mazapán o rompe la piñata.', () => newsStore('Ooh La La')],
      ['Photo booths', 'Cabinas de fotos', 'Two of them, by the railing near the food court. Bring a friend.', 'Son dos, junto al barandal cerca del food court. Lleva a alguien.', () => goSpot(1, 14, -38.6, 14, -34.3)],
      ['Massage chairs by The Greenery', 'Sillones de masaje junto a The Greenery', 'Sit down and put in a dollar.', 'Siéntate y métele un dólar.', () => goSpot(0, -130.6, 10.6, -130.6, 13.4)],
      ['A quince', 'Una quinceañera', 'Pick a dress at Moda Allettante, and your chambelanes and damas follow you through the mall.', 'Elige un vestido en Moda Allettante, y tus chambelanes y damas te siguen por el mall.', () => newsStore('Moda Allettante')],
      ['Sears and the skylights', 'Sears y los tragaluces', 'Sears was rebuilt outside, with doors in its glass corners, and the skylights have their fixtures.', 'Sears se rehízo por fuera, con puertas en sus esquinas de vidrio, y los tragaluces ya tienen su estructura.', () => newsDoor('Sears')],
      ['Red and green lemonade', 'Limonada roja y verde', 'Cherry and lime, at Hot Dog on a Stick.', 'De cereza y de limón, en Hot Dog on a Stick.', () => newsStore('Hot Dog on a Stick')],
      ['Tell us what you remember', 'Cuéntanos lo que recuerdas', 'Stop in front of a store and tap “Remember something else?”.', 'Párate frente a una tienda y toca “¿Recuerdas algo más?”.'],
    ]],
  ],
};
for (const [d, D, L] of NEWS.days) { LANG.dict.set(d, D); for (const [t, T, x, X] of L) { LANG.dict.set(t, T); LANG.dict.set(x, X); } }
const newsLast = () => { try { return localStorage.getItem(NEWS.key); } catch (e) { return NEWS.seen || null; } }, newsTop = () => NEWS.days[0][2][0][0];
const newsDot = () => document.body.classList.toggle('fresh', newsLast() !== newsTop());

// ---- getting there ------------------------------------------------------------------------------------------------------------------------------------------
function goSpot(lv, x, z, X, Z) {              // the nearest place to stand, facing X, Z
  stopFun(); leaveCar(); PL.ride = PL.seat = PL.train = PL.toy = null; PL.lv = lv; let to = null; for (let r = 0; r <= 4 && !to; r += .5) for (let i = 0; i < 12 && !to; i++) { const a = x + Math.cos(i * .5236) * r, b = z + Math.sin(i * .5236) * r; if (roomFor(a, b)) to = [a, b]; }
  [PL.x, PL.z] = to || [x, z]; PL.y = floorY(lv, PL.x, PL.z); PL.yaw = Math.atan2(PL.x - X, PL.z - Z); PL.pitch = 0; PL.vx = PL.vz = 0; PL.cool = 1; sheet(false);
}
const newsStore = n => goTo(STORES.find(s => s.n.startsWith(n))), newsDoor = n => goToDoor(EXITS.find(d => d.n.startsWith(n)));

// ---- the list -----------------------------------------------------------------------------------------------------------------------------------------------
function news(on) {
  const $n = i => document.getElementById(i), N = $n('news'), inside = typeof started !== 'undefined' && started; if (on === NEWS.on) return; NEWS.on = on; N.classList.toggle('on', on); N.inert = !on; $n('title').inert = on; $n('sheet').inert = on || !$n('sheet').classList.contains('on');
  if (!on) { if (NEWS.from && NEWS.from.offsetParent) NEWS.from.focus({ preventScroll: true }); return; }
  const was = newsLast(), box = $n('newsbox'), mk = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s) e.textContent = s; return e; }; box.textContent = ''; let fresh = !!was && NEWS.days.some(d => d[2].some(q => q[0] === was));      // what came in since the last look is marked, unless this is the first one
  for (const [d, , L] of NEWS.days) {
    const ul = mk('ul'); box.append(mk('h3', '', d), ul);
    for (const [t, , x, , go, when] of L) {
      if (t === was) fresh = false; const li = mk('li'), w = mk('div'), h = mk('h4'); h.append(mk('span', '', t)); if (fresh) h.append(mk('em', '', 'New')); w.append(h, mk('p', '', x)); li.append(w);
      if (go && inside && (!when || when())) { const b = mk('button', '', 'Go there'); b.onclick = () => { news(false); go(); }; li.append(b); } ul.append(li);
    }
  }
  try { localStorage.setItem(NEWS.key, newsTop()); } catch (e) { NEWS.seen = newsTop(); } newsDot(); N.scrollTop = 0; $n('newsdone').focus({ preventScroll: true });
}
for (const i of ['bnews', 'mnews']) document.getElementById(i).onclick = e => { NEWS.from = e.currentTarget; news(true); };
document.getElementById('newsdone').onclick = () => news(false); newsDot();
