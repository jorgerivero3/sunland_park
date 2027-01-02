// The menus in Spanish. Only what the game says to you: buttons, menus, hints and the messages that pop up. Nothing in the mall itself changes:
// signs, store and place names, prices, what people say in their bubbles, movies, book pages and arcade screens stay the way they were.
// The rest of the game goes on writing English. While Spanish is on, an observer swaps each piece of text on the page as it appears (enText gives
// the English back), and in English none of this runs. A new button or message needs a line in WORDS below, or in SHAPES if it has a name or a number in it.
// Without one it simply stays in English. The words come as "English = Spanish", whole messages or single sentences.
const LANG = { es: false, seen: new WeakMap(), attrs: new WeakMap(), eye: null, dict: new Map(), missed: new Set() };
const WORDS = `
# the front door
El Paso, New Year’s Eve 2003. = El Paso, víspera de Año Nuevo de 2003.
The ball drops in Center court at midnight. = La esfera baja en Center court a medianoche.
El Paso, late August 2003. = El Paso, finales de agosto de 2003.
A day here lasts 24 minutes. = Un día aquí dura 24 minutos.
A day here lasts 24 minutes, and the stores close at 11. = Un día aquí dura 24 minutos, y las tiendas cierran a las 11.
Your name = Tu nombre
Choose your look = Elige tu estilo
Unlocking the doors… = Abriendo las puertas…
Updating the mall… = Actualizando el mall…
Walk in = Entrar
Walk alone = Pasear a solas
People inside can see your name, your look and where you walk. = Adentro, los demás ven tu nombre, tu estilo y por dónde caminas.
You were invited to a private mall. = Te invitaron a un mall privado.
Only people with this link are inside. = Adentro solo está la gente que tiene este enlace.
This device could not draw the mall = Este dispositivo no pudo dibujar el mall
The mall was updated = El mall se actualizó
The mall was updated. Refreshing… = El mall se actualizó. Recargando…
First-person view of the mall = Vista del mall en primera persona
# on the screen while you walk
Sound = Sonido
Map and stores = Mapa y tiendas
Wave = Saludar
See your quince court = Ver tu corte de quince
Upper level = Planta alta
Lower level = Planta baja
Over the mall = Sobre el mall
Parking lot = Estacionamiento
Carnival = Carnaval
Toys R Us lot = Estacionamiento de Toys R Us
Restroom hallway = Pasillo de los baños
Left thumb walks, push past the circle to run. Right thumb looks around. The arrow jumps. = El pulgar izquierdo camina; empuja más allá del círculo para correr. El derecho mira alrededor. La flecha salta.
Jump = Saltar
Honk = Tocar el claxon
Tap the arrow to jump over the railing = Toca la flecha para saltar el barandal
Space to jump over the railing = Espacio para saltar el barandal
Something is in the way down there. Try a few steps along = Hay algo estorbando allá abajo. Prueba unos pasos más allá
W A S D to walk, drag or click to look, Space to jump, E for the button, R to correct a store, Shift to hurry, Q to wave, G to dance, M for the map. = W A S D para caminar, arrastra o haz clic para mirar, Espacio para saltar, E para el botón, R para corregir una tienda, Shift para ir más rápido, Q para saludar, G para bailar, M para el mapa.
Left thumb up for gas, down to brake or reverse, sideways to steer. Hold the horn to honk. = Pulgar izquierdo hacia arriba para acelerar, hacia abajo para frenar o ir en reversa, a los lados para dar vuelta. Mantén presionado el claxon para pitar.
W for gas, S to brake or reverse, A and D to steer, H to honk, E to get out. = W para acelerar, S para frenar o ir en reversa, A y D para dar vuelta, H para pitar, E para bajarte.
the Organ Mountains = las montañas Organ
the Franklin Mountains = las montañas Franklin
Ranger Peak and the TV towers = Ranger Peak y las torres de televisión
the ASARCO smokestacks = las chimeneas de ASARCO
the Sierra de Juárez = la Sierra de Juárez
the Upper Valley and New Mexico = el Upper Valley y Nuevo México
# the menu
Lower = Baja
Upper = Alta
Outside = Afuera
Done = Listo
Close = Cerrar
Go there = Ir ahí
What’s new = Novedades
New = Nuevo
Map of the mall. = Mapa del mall.
Tap a store to pick it. = Toca una tienda para elegirla.
Change your look = Cambia tu estilo
Language = Idioma
Walk with = Camina con
Who to walk with = Con quién caminar
After hours = Después de cerrar
People here = Quién está aquí
Invite friends = Invitar amigos
Start a private mall = Abrir un mall privado
Go to the public mall = Ir al mall público
Join the shared mall = Entrar al mall compartido
Link to this mall = Enlace a este mall
Link copied = Enlace copiado
Come walk around the mall with me = Ven a pasear por el mall conmigo
Saturday list = Lista del sábado
Stores on this level = Tiendas de esta planta
Restrooms = Baños
spot is a guess = lugar aproximado
Hot air balloons = Globos aerostáticos
see the mall from above = mira el mall desde arriba
The carnival = El carnaval
The carnival, balloons, and doors from the parking lot = El carnaval, los globos y las puertas del estacionamiento
Toys R Us, across the street = Toys R Us, cruzando la calle
Correct something where I’m standing = Corregir algo del lugar donde estoy
Floor polisher = Máquina de pulir pisos
Mall walkers = Caminantes del mall
Mariachi in the food court = Mariachi en el food court
Rock band by FYE = Banda de rock junto a FYE
out walking now = están caminando ahora
The couple in matching shirts = La pareja de las camisetas iguales
The couple = La pareja
Her = Ella
Him = Él
Balloons = Globos
Your car = Tu carro
Northwest = Noroeste
Southwest = Suroeste
South = Sur
East = Este
Northeast = Noreste
North = Norte
# the Saturday list
Toss a penny in a glass-block fountain = Echa un centavo en una fuente de bloques de vidrio
Jump over a railing down to the lower level = Salta un barandal hacia la planta baja
Ride an escalator = Súbete a una escalera eléctrica
See the puppies at the pet store = Ve a los cachorros en la tienda de mascotas
Find the white horse = Encuentra el caballo blanco
Cut through JCPenney from one court to the other = Cruza por JCPenney de una plaza a la otra
Sit down for a movie = Siéntate a ver una película
Go all the way to the back of Sears = Llega hasta el fondo de Sears
Come in through a department store from the parking lot = Entra desde el estacionamiento por una tienda departamental
Ride the escalator inside a department store = Súbete a la escalera eléctrica dentro de una tienda departamental
Get sprayed at a perfume counter = Deja que te rocíen en un mostrador de perfumes
Ride the food court train = Súbete al tren del food court
Walk through the arcade = Recorre las maquinitas
Spot Mount Cristo Rey from the parking lot = Encuentra Mount Cristo Rey desde el estacionamiento
Take a car for a drive around the lots = Da una vuelta en carro por los estacionamientos
Take a spin on a coin-operated ride = Súbete a un juego de monedas
Watch a coin spiral down a donation stand = Mira una moneda dar vueltas en un embudo de donativos
Find the other white horse, outside = Encuentra el otro caballo blanco, afuera
Cross the street to Toys R Us = Cruza la calle a Toys R Us
Try something on and wear it out = Pruébate algo y llévatelo puesto
Eat something from the food court = Come algo del food court
Play a game at Tilt = Juega algo en Tilt
Drive the RC car at RadioShack = Maneja el carro a control remoto en RadioShack
Get your picture taken = Tómate una foto
Squeeze into a photo booth = Métete en una cabina de fotos
Ride a floor polisher after closing = Maneja una máquina de pulir después de cerrar
Do a lap with the mall walkers = Da una vuelta con los caminantes del mall
Bring the lost couple back together = Reúne a la pareja que se perdió
Share a bite of your food with somebody = Comparte un bocado con alguien
Walk the whole mall with somebody = Recorre todo el mall con alguien
See the whole mall from a hot air balloon = Mira todo el mall desde un globo aerostático
Go on a ride at the carnival = Súbete a un juego del carnaval
Ride the Ferris wheel = Súbete a la rueda de la fortuna
Win a prize at the carnival = Gana un premio en el carnaval
Walk out in a quince dress with your court = Sal con vestido de quinceañera y tu corte
Make it rain at a cash machine = Haz llover billetes en un cajero
Put a dollar in a massage chair = Ponle un dólar a un sillón de masaje
Get your ears pierced at Claire’s = Hazte perforar las orejas en Claire’s
Break the piñata at Ooh La La = Rompe la piñata en Ooh La La
Unwrap a mazapán in one piece = Desenvuelve un mazapán sin romperlo
# other people
Joining… = Entrando…
Reconnecting… = Reconectando…
Walk to rejoin = Camina para volver
Private mall = Mall privado
just you = solo tú
Just you here = Solo tú aquí
Private mall. = Mall privado.
Only people with your link can walk in. = Solo puede entrar quien tenga tu enlace.
The public mall. = El mall público.
Anyone on this site can walk in. = Puede entrar cualquiera que visite este sitio.
Tap a name to go to them. = Toca un nombre para ir con esa persona.
You are walking alone. = Estás paseando a solas.
Joining the shared mall… = Entrando al mall compartido…
The shared mall is out of reach. Still trying. = No se puede llegar al mall compartido. Seguimos intentando.
You left the shared mall after standing still. Walk to rejoin. = Saliste del mall compartido por quedarte sin moverte. Camina para volver.
You stood still a while, so you left the shared mall = Te quedaste un rato sin moverte y saliste del mall compartido
That private mall is full, so you are walking alone = Ese mall privado está lleno, así que estás paseando a solas
Lost the connection. Trying to get you back = Se perdió la conexión. Intentando volver
Can't reach the others right now. The mall is all yours = No se puede llegar a los demás en este momento. El mall es todo tuyo
You are back with everyone = Ya estás de vuelta con todos
You waved = Saludaste
Helping the lost couple = Ayudando a la pareja perdida
Up in a balloon = En un globo
Polishing = Puliendo el piso
Dancing = Bailando
Dance = Bailar
Stop dancing = Dejar de bailar
Dance to the mariachi = Baila con el mariachi
Jump around to the rock band by FYE = Salta con la banda de rock junto a FYE
Riding along = De pasajero
Driving = Manejando
Walking = Caminando
Walking laps = Dando vueltas
With you = Contigo
Asked = Invitación enviada
Here now = Está aquí
Tap whoever is with you to say goodbye. = Toca a quien va contigo para despedirte.
Pick a friend who is here, or one of the regulars. = Elige a alguien que esté aquí, o a uno de los de siempre.
Pick one of the regulars. = Elige a uno de los de siempre.
When friends are here, they come first in this row. = Cuando haya amigos aquí, salen primero en esta fila.
The two of you stroll across the mall by yourselves, and you can steer whenever you like. = Los dos recorren el mall por su cuenta, y tú puedes cambiar el rumbo cuando quieras.
Go inside the mall first = Primero entra al mall
Everybody went their own way = Cada quien se fue por su lado
No way through from here. Walk out into the hall = Por aquí no se puede pasar. Sal al pasillo
That’s the mall, end to end = Ese es el mall, de punta a punta
Keep walking = Sigue caminando
Step out = Salte
Stop here = Párate aquí
Walk with them = Camina con ellos
to the escalator = hacia la escalera eléctrica
The mall walkers are here. They came in by the food court = Llegaron los caminantes del mall. Entraron por el food court
See you tomorrow! = ¡Hasta mañana!
That’s the walk. = Terminó la caminata.
# the couple who lost each other
Walk him back to her = Llévalo con ella
Ask where he went = Pregúntale adónde se fue él
Take her to look for him = Llévala a buscarlo
Let her wait here = Que ella espere aquí
Let him wait here = Que él espere aquí
looking for him together = buscándolo juntos
taking him back to her = llevándolo con ella
taking him back, she’s upstairs = llevándolo, ella está arriba
taking him back, she’s downstairs = llevándolo, ella está abajo
Closing time. The couple found each other at the doors = Hora de cerrar. La pareja se encontró en las puertas
The couple is back together = La pareja está junta otra vez
The couple in the matching shirts lost each other. Help him find her = La pareja de las camisetas iguales se perdió. Ayúdalo a encontrarla
Together again = Juntos otra vez
walking laps together = dando vueltas juntos
back together = juntos otra vez
he’s with you = él va contigo
she’s with you = ella va contigo
lost each other. Go to her = se perdieron. Ve con ella
Ask around for him. Look for the shirt = Pregunta por él. Busca la camiseta
She’s upstairs, by the bench near Finish Line = Ella está arriba, junto a la banca cerca de Finish Line
Take him back to her. She’s upstairs, by the bench near Finish Line = Llévalo con ella. Está arriba, junto a la banca cerca de Finish Line
Help her find him = Ayúdala a encontrarlo
# things to do in the halls
Get out = Bájate
Get off = Bájate
Get off here = Bájate aquí
Hop off = Bájate
Climb out = Sal de la canasta
Never mind = Mejor no
Stand up = Levántate
Sit down = Siéntate
Take a seat = Toma asiento
Let a few go down first = Deja que bajen algunas primero
Ride the floor polisher = Súbete a la máquina de pulir
Ride the train = Súbete al tren
Here it comes around = Ahí viene
Drop a coin = Echa una moneda
Drop another coin = Echa otra moneda
Toss a penny = Echa un centavo
Get in the photo booth = Entra a la cabina de fotos
Use the directory = Consulta el directorio
Get cash = Saca dinero
More money! = ¡Más dinero!
Sit in the massage chair = Siéntate en el sillón de masaje
Put in a dollar = Ponle un dólar
It found the knot right away = Encontró el nudo a la primera
Just until the bags feel lighter = Nomás hasta que las bolsas pesen menos
Eyes closed. Five more stores to go = Ojos cerrados. Faltan cinco tiendas
That’s your dollar = Se acabó tu dólar
No room to open the door here = Aquí no hay espacio para abrir la puerta
That’s as far as Mesa Hills Drive goes here = Hasta aquí llega Mesa Hills Drive
Somebody is in the way = Alguien está estorbando
# opening and closing
Toys R Us closes in 15 minutes = Toys R Us cierra en 15 minutos
The stores close in 15 minutes = Las tiendas cierran en 15 minutos
Toys R Us is closing. The doors stay open until you leave = Toys R Us está cerrando. Las puertas siguen abiertas hasta que salgas
The stores are closing. The halls and the movies stay open = Las tiendas están cerrando. Los pasillos y el cine siguen abiertos
Good morning. The stores are opening = Buenos días. Las tiendas están abriendo
# floor polishers
Somebody just took it = Alguien la acaba de tomar
Left thumb steers. The floor shines where you’ve been = El pulgar izquierdo da vuelta. El piso brilla por donde pasas
W A S D to drive. The floor shines where you’ve been = W A S D para manejar. El piso brilla por donde pasas
The mall is about to open. Back it goes = El mall está por abrir. Hay que regresarla
The floor machines are out = Ya salieron las máquinas de pulir
End of the ride = Fin del paseo
All of them are taken. Ask for a ride = Todas están ocupadas. Pide que te lleven
Step out first = Primero salte del grupo
Hop off first = Primero bájate
# balloons and the carnival
step on the mat to ride = párate en el tapete para subir
Welcome aboard. = Te damos la bienvenida a bordo.
Left thumb walks around the basket = El pulgar izquierdo camina por la canasta
W A S D to walk around the basket = W A S D para caminar por la canasta
Back on the ground = De vuelta en tierra
The balloon is almost ready = El globo ya casi está listo
Step on the mat to board the balloon = Párate en el tapete para subir al globo
Wait on the mat = Espera en el tapete
Last landing of the day = Último aterrizaje del día
the carousel = el carrusel
the Sizzler = el Sizzler
the Zipper = el Zipper
the Dragon coaster = la montaña rusa Dragon
the Pharaoh ship = el barco Pharaoh
the Ferris wheel = la rueda de la fortuna
the race car = el carro de carreras
the rocket = el cohete
Go down the slide = Tírate por la resbaladilla
Throw some darts = Tira unos dardos
Cotton candy. Mind your hair = Algodón de azúcar. Cuidado con el pelo
Hot off the stick = Recién hecho
last ride of the night = último viaje de la noche
That was the last ride of the night = Ese fue el último viaje de la noche
Leave the line = Salte de la fila
getting on = subiendo
Full. You’re on the next one = Lleno. Te toca en el siguiente
Grab a mat and climb = Toma un tapete y sube
down the slide = bajando por la resbaladilla
up the stairs = subiendo las escaleras
Tap when the ring is on a balloon = Toca cuando el aro esté sobre un globo
Click when the ring is on a balloon = Haz clic cuando el aro esté sobre un globo
Three wins a prize = Con tres ganas premio
Not one. It happens to everybody = Ni uno. A todos nos pasa
Stop playing = Deja de jugar
# your look
Your look = Tu estilo
Shape = Figura
Build = Cuerpo
Medium = Mediano
Slim = Delgado
Athletic = Atlético
Curvy = Con curvas
Stocky = Fornido
Full = Talla grande
Hair = Pelo
Hair color = Color de pelo
Color = Color
Skin = Piel
Shirt = Playera
On = Puesto
Androgynous = Andrógino
Masc = Masculino
Femme = Femenino
Short = Corto
Buzz cut = A rape
Spiky = De picos
Curls = Rizos
Bob = Melena
Long = Largo
Ponytail = Cola de caballo
Locs = Rastas
Dark brown = Castaño oscuro
Blonde = Rubio
Tap something to try it on = Toca algo para probártelo
Click something to try it on = Haz clic en algo para probártelo
Choices = Opciones
Clothes = Ropa
What you came in = Lo que traías puesto
Hats = Sombreros
Glasses = Lentes
Around your neck = En el cuello
No necklace = Sin collar
Earrings = Aretes
No earrings = Sin aretes
Bags = Bolsas
Shoes = Zapatos
Your own shoes = Tus propios zapatos
Your own hair = Tu propio pelo
Jeans = Pantalones de mezclilla
Your own color = Tu propio color
Looking at your court = Viendo a tu corte
Through your own eyes = Con tus propios ojos
Pick a dress. Your court waits outside the store = Elige un vestido. Tu corte espera afuera de la tienda
Tiaras = Tiaras
No tiara = Sin tiara
Silver tiara = Tiara plateada
Gold tiara = Tiara dorada
Pink tiara = Tiara rosa
Your court = Tu corte
Pick a quince dress first = Primero elige un vestido de quinceañera
Nobody = Nadie
Two couples and your chambelán = Dos parejas y tu chambelán
Four couples and your chambelán = Cuatro parejas y tu chambelán
Quince dress = Vestido de quinceañera
Chambelanes and damas = Chambelanes y damas
# colors
Black = Negro
White = Blanco
Red = Rojo
Navy = Azul marino
Blue = Azul
Green = Verde
Gold = Dorado
Maroon = Guinda
Gray = Gris
Brown = Café
Tan = Beige
Pink = Rosa
Purple = Morado
Orange = Naranja
Turquoise = Turquesa
Cream = Crema
Yellow = Amarillo
Teal = Verde azulado
Charcoal = Gris oscuro
Hot pink = Rosa mexicano
Light blue = Azul claro
Royal blue = Azul rey
Lime = Verde limón
Lavender = Lavanda
Silver = Plateado
Denim = Mezclilla
Coral = Coral
Olive = Verde olivo
Mint = Menta
Forest = Verde bosque
Dark denim = Mezclilla oscura
Wine = Vino
# clothes
T-shirt = Playera
Striped tee = Playera de rayas
Rugby shirt = Playera de rugby
Flannel shirt = Camisa de franela
Tropical shirt = Camisa tropical
Tie-dye tee = Playera tie-dye
Tie-dye = Playera tie-dye
Polo = Polo
Button-down = Camisa de botones
Hoodie = Sudadera con gorro
Track jacket = Chamarra deportiva
Tuxedo = Esmoquin
Blazer = Saco
Band tee = Playera de banda
Baseball tee = Playera de béisbol
Jersey = Jersey
Sequin top = Blusa de lentejuelas
Tank top = Blusa sin mangas
Western shirt = Camisa vaquera
Argyle sweater = Suéter de rombos
Denim jacket = Chamarra de mezclilla
Puffy vest = Chaleco acolchado
Velour top = Sudadera de terciopelo
Guayabera = Guayabera
Wrap top = Blusa cruzada
Floral print = Estampado de flores
Polka dots = De lunares
Star tee = Playera de estrella
Suit and tie = Traje y corbata
Pinstripe shirt = Camisa de rayas finas
Camo tee = Playera camuflada
Flame shirt = Camisa de llamas
Leopard print = Estampado de leopardo
Dress = Vestido
Shorts = Shorts
Skirt = Falda
Charcoal suit = Traje gris oscuro
Navy suit = Traje azul marino
Tan suit = Traje beige
Navy blazer = Saco azul marino
Blue button-down = Camisa azul de botones
Floral dress = Vestido de flores
Blazer and skirt = Saco y falda
Polka dot dress = Vestido de lunares
Wrap top and slacks = Blusa cruzada y pantalón de vestir
Red dress = Vestido rojo
Leopard top = Blusa de leopardo
Plum wrap top = Blusa cruzada ciruela
Gray hoodie = Sudadera gris
Star tee and shorts = Playera de estrella y shorts
Striped tee and skirt = Playera de rayas y falda
Maroon shirt = Camisa guinda
Black blazer and jeans = Saco negro y pantalón de mezclilla
Silver sequin top = Blusa de lentejuelas plateadas
Black wrap dress = Vestido cruzado negro
Coral wrap top = Blusa cruzada coral
Brown blazer and jeans = Saco café y pantalón de mezclilla
Lavender sweater = Suéter lavanda
Cream shirt and skirt = Camisa crema y falda
Charcoal dress = Vestido gris oscuro
Red polo = Polo roja
Pink polo and denim skirt = Polo rosa y falda de mezclilla
Green rugby = Playera de rugby verde
Navy hoodie = Sudadera azul marino
Pink tank and jeans = Blusa rosa sin mangas y pantalón de mezclilla
Tie-dye and shorts = Playera tie-dye y shorts
Sequin tank and skirt = Blusa de lentejuelas y falda
Lime polka dots = Lunares verde limón
Striped dress = Vestido de rayas
Gold sequin top = Blusa de lentejuelas doradas
Little black dress = Vestidito negro
Leopard and black skirt = Leopardo y falda negra
Red tank dress = Vestido rojo sin mangas
Hot pink wrap top = Blusa cruzada rosa mexicano
Purple sequin dress = Vestido de lentejuelas moradas
Pink velour set = Conjunto rosa de terciopelo
Turquoise tank = Blusa turquesa sin mangas
Striped tee and mini = Playera de rayas y minifalda
Denim jacket and skirt = Chamarra de mezclilla y falda
Mint hoodie = Sudadera menta
Wine suit = Traje color vino
Teal wrap dress = Vestido cruzado verde azulado
Cream floral dress = Vestido crema de flores
Mint sweater = Suéter menta
Blue wrap top = Blusa cruzada azul
Lavender floral dress = Vestido lavanda de flores
Pink striped tee = Playera de rayas rosas
Turquoise polka dots = Lunares turquesa
Black dress = Vestido negro
Dark rinse jeans = Pantalón de mezclilla oscura
Stonewashed jeans = Pantalón de mezclilla deslavada
Light wash jeans = Pantalón de mezclilla clara
Black jeans = Pantalón de mezclilla negra
White jeans = Pantalón de mezclilla blanca
Denim skirt = Falda de mezclilla
Cutoffs = Shorts deshilachados
Wine shirt = Camisa color vino
Red wrap dress = Vestido cruzado rojo
Black sequin dress = Vestido de lentejuelas negras
Cream blazer = Saco crema
Teal tropical shirt = Camisa tropical verde azulado
Red tropical shirt = Camisa tropical roja
Turquoise hoodie = Sudadera turquesa
Skate tee = Playera de skate
Maroon rugby = Playera de rugby guinda
Blue flannel = Camisa de franela azul
Mint polo and shorts = Polo menta y shorts
Wine hoodie = Sudadera color vino
Navy sequin dress = Vestido de lentejuelas azul marino
Maroon blazer = Saco guinda
Wine floral dress = Vestido color vino de flores
Gold wrap top = Blusa cruzada dorada
Black tuxedo = Esmoquin negro
White dinner jacket = Saco de gala blanco
Powder blue tuxedo = Esmoquin azul pastel
Burgundy tuxedo = Esmoquin borgoña
Gray suit = Traje gris
Gold tuxedo = Esmoquin dorado
Orange band tee = Playera de banda naranja
Lime tank and skirt = Blusa verde limón sin mangas y falda
Spurs jersey = Jersey de los Spurs
Red jersey = Jersey rojo
Navy jersey = Jersey azul marino
Gold jersey = Jersey dorado
Green jersey = Jersey verde
Red band tee = Playera de banda roja
Lime band tee = Playera de banda verde limón
Purple band tee and skirt = Playera de banda morada y falda
Black hoodie = Sudadera negra
# hats, glasses, jewelry, bags, shoes, hair
No hat = Sin sombrero
Cap = Gorra
Cap, backwards = Gorra al revés
Visor = Visera
Bucket hat = Gorro pescador
Beanie = Gorro tejido
Cowboy hat = Sombrero vaquero
Fedora = Sombrero fedora
Sun hat = Sombrero de playa
Newsboy cap = Boina
Headband = Diadema
Hair bow = Moño
Tiara = Tiara
Cat ears = Orejas de gato
Flower = Flor
Headphones = Audífonos
No glasses = Sin lentes
Round wire frames = Redondos de metal
Black rectangles = Rectangulares negros
Red cat-eyes = Ojo de gato rojos
Silver ovals = Ovalados plateados
Tortoise squares = Cuadrados de carey
Blue frames = Armazón azul
Half rims = De media montura
Gold aviators = Aviador dorados
Mirrored aviators = Aviador de espejo
Black wraparounds = Envolventes negros
Yellow wraparounds = Envolventes amarillos
Big white frames = Grandes blancos
Big black frames = Grandes negros
Rose shields = De pantalla rosa
Heart frames = De corazón
Gold chain = Cadena de oro
Rope chain = Cadena trenzada
Pearls = Perlas
Gold heart = Corazón de oro
Diamond pendant = Dije de diamante
Turquoise necklace = Collar de turquesa
Black choker = Gargantilla negra
Dog tags = Placas militares
Shell necklace = Collar de conchas
Pink boa = Boa rosa
Black boa = Boa negra
Red scarf = Bufanda roja
Striped scarf = Bufanda de rayas
Silver chain = Cadena de plata
Name plate = Collar con nombre
Diamond studs = Broqueles de diamante
Gold hoops = Arracadas de oro
Big hoops = Arracadas grandes
Pearl drops = Aretes de perla
Turquoise dangles = Aretes largos de turquesa
Silver stars = Estrellas de plata
Feathers = Plumas
No bag = Sin bolsa
Brown shoulder bag = Bolsa café de hombro
Pink baguette bag = Bolsa baguette rosa
Canvas tote = Bolsa de lona
Backpack = Mochila
Messenger bag = Bolsa de mensajero
Fanny pack = Cangurera
Rodeo buckle = Hebilla de rodeo
Running shoes = Tenis para correr
Skate shoes = Tenis de skate
High-tops = Tenis de bota
Cowboy boots = Botas vaqueras
Heels = Tacones
Loafers = Mocasines
Sandals = Sandalias
Long and blonde = Largo y rubio
Black bob = Melena negra
Red curls = Rizos rojos
Pink bob = Melena rosa
Long and blue = Largo y azul
Brown ponytail = Cola de caballo castaña
Silver locs = Rastas plateadas
# what the button offers in a store
Try something on = Pruébate algo
Try on accessories = Pruébate accesorios
Try on a tuxedo = Pruébate un esmoquin
Try on jeans = Pruébate unos jeans
Try on a jersey = Pruébate un jersey
Try on jewelry = Pruébate joyería
Try on caps = Pruébate gorras
Try on hats = Pruébate sombreros
Try on sunglasses = Pruébate lentes de sol
Try on glasses = Pruébate lentes
Try on bags and belts = Pruébate bolsas y cinturones
Try on shoes = Pruébate zapatos
Try on sneakers = Pruébate unos tenis
Try on a wig = Pruébate una peluca
Try on a suit = Pruébate un traje
Try on a bag = Pruébate una bolsa
Try on a quince dress = Pruébate un vestido de quinceañera
Try on a watch = Pruébate un reloj
Get a haircut = Córtate el pelo
Get your nails done = Píntate las uñas
Get your ears pierced = Perfórate las orejas
Order a sub = Pide un sándwich
Order some chicken = Pide pollo
Order something on a stick = Pide algo en palito
Order a slice = Pide una rebanada
Order a steak sandwich = Pide un sándwich de bistec
Order from the wok = Pide algo del wok
Order a pretzel = Pide un pretzel
Order lunch = Pide de comer
Order ice cream = Pide un helado
Get a shake = Pide una malteada
Get a snack = Compra botana
Try a body mist = Prueba una fragancia
Try the lotions = Prueba las cremas
Try a perfume = Prueba un perfume
Try the soaps = Prueba los jabones
Smell the candles = Huele las velas
Listen to a record = Escucha un disco
Try the ringtones = Prueba los tonos de celular
Wind a music box = Dale cuerda a una caja de música
Read a book = Lee un libro
Shake a snow globe = Agita una esfera de nieve
Engrave something = Graba algo
Open a pack of cards = Abre un sobre de tarjetas
Paint a picture = Pinta un cuadro
Test your eyes = Hazte un examen de la vista
Ring the crystal = Haz sonar las copas
Try out the pans = Prueba los sartenes
Flip through the channels = Cámbiale a la tele
Buy some candy = Compra dulces
Fill a bag with candy = Llena una bolsa de dulces
Hit the piñata = Pégale a la piñata
Play the demo = Juega el demo
Play a game = Juega algo
Drive the RC car = Maneja el carro a control remoto
Shoot some hoops = Encesta unas canastas
Wind up the toy dog = Dale cuerda al perrito
Do it again = Otra vez
Blow bubbles = Haz burbujas
Pet the puppies = Acaricia a los cachorros
Get new heels = Cámbiales los tacones a tus zapatos
Try the mattress = Prueba el colchón
Try the treadmill = Prueba la caminadora
Sit on the mower = Súbete a la podadora
Open the refrigerator = Abre el refrigerador
Close the refrigerator = Cierra el refrigerador
Try the drill = Prueba el taladro
Squeeze the trigger = Aprieta el gatillo
Ring the bike bells = Toca los timbres de las bicis
Bounce a ball = Bota una pelota
# New Year's Eve
Take champagne = Toma champaña
Take sparkling juice = Toma jugo espumoso
Champagne = Champaña
Sparkling juice = Jugo espumoso
the waiter = el mesero
Happy New Year! = ¡Feliz año nuevo!
New Year’s Eve in Center court = Año Nuevo en Center court
New Year’s party by Sears = Fiesta de Año Nuevo junto a Sears
Dance at the New Year’s party by Sears = Baila en la fiesta de Año Nuevo junto a Sears
Go to the ball drop = Ir a ver bajar la esfera
the ball drops at midnight = la esfera baja a medianoche
the ball is coming down now = la esfera ya viene bajando
it’s 2004! = ¡ya es 2004!
Two minutes to midnight. The ball comes down in Center court and the food court = Faltan dos minutos para la medianoche. La esfera baja en Center court y en el food court
The ball is coming down in Center court and the food court. Less than a minute to go = La esfera ya viene bajando en Center court y en el food court. Falta menos de un minuto
Clink glasses with somebody at the New Year’s party = Brinda con alguien en la fiesta de Año Nuevo
Count down to midnight in Center court or the food court = Haz la cuenta regresiva en Center court o en el food court
# eating and sharing
What will you have? = ¿Qué te sirvo?
Here you go = Aquí tienes
Enjoy = Buen provecho
There you are = Listo, aquí está
Pick up to three scoops = Elige hasta tres bolas
Three is the limit. Any more and it falls over = Tres es el límite. Con otra se cae
Take it = Llévatelo
Ice cream = Helado
Take a sip = Toma un trago
Take a lick = Dale una lamida
Bite the cone = Muerde el cono
Take a bite = Dale una mordida
You gave away the last bite = Regalaste el último bocado
You gave away the last sip = Regalaste el último trago
All gone = Se acabó
That was good = Estuvo bueno
Every last bit = Hasta la última migaja
Turkey sub = Sándwich de pavo
Meatball sub = Sándwich de albóndigas
Cookie = Galleta
Chicken sandwich = Sándwich de pollo
Waffle fries = Papas waffle
Lemonade = Limonada
Hot dog on a stick = Hot dog en palito
Cheese on a stick = Queso en palito
Slice of cheese = Rebanada de queso
Slice of pepperoni = Rebanada de pepperoni
Soda = Refresco
Steak sandwich = Sándwich de bistec
Fries = Papas fritas
Orange chicken = Pollo a la naranja
Fried rice = Arroz frito
Egg roll = Rollito primavera
Salted pretzel = Pretzel con sal
Cinnamon sugar pretzel = Pretzel de canela y azúcar
Popcorn = Palomitas
Ice cream cone = Cono de helado
Strawberry shake = Malteada de fresa
Garden salad = Ensalada
Tortilla soup = Sopa de tortilla
Club sandwich = Club sándwich
Nuggets = Nuggets
Noodles = Fideos
Pretzel bites = Bocaditos de pretzel
Sundae = Sundae
Box of candy = Caja de dulces
Iced tea = Té helado
Chocolate shake = Malteada de chocolate
Cherry lemonade = Limonada de cereza
Lime lemonade = Limonada de limón verde
Bag of candy = Bolsa de dulces
What’s left of a mazapán = Lo que queda de un mazapán
Cotton candy = Algodón de azúcar
Vanilla = Vainilla
Chocolate = Chocolate
Strawberry = Fresa
Mint chip = Menta con chispas
Butter pecan = Nuez
Rainbow sherbet = Nieve arcoíris
Blue bubble gum = Chicle azul
Cookies and cream = Galletas con crema
# the candy store
Sandía con chile. The chile comes first = Sandía con chile. Primero se siente el chile
Mango con chile. Sweet, then not = Mango con chile. Dulce, y luego no tanto
Cocada. Coconut in three colors = Cocada. Coco de tres colores
Oblea con cajeta. Caramel between two wafers = Oblea con cajeta. Cajeta entre dos obleas
Tamarindo on a little spoon = Tamarindo en cucharita
Palanqueta. Peanuts and burnt sugar = Palanqueta. Cacahuates y azúcar quemada
Manzana con chamoy. Napkins are over there = Manzana con chamoy. Allá están las servilletas
Fill a bag = Llena una bolsa
Six scoops fill a bag = Seis cucharadas llenan una bolsa
That’s a full bag. It won’t close = Ya está llena. No va a cerrar
Shake on chile = Échale chile
Put some candy in first = Primero ponle dulces
No chile = Sin chile
Start over = Empezar de nuevo
Easy… = Con cuidado…
Slower than that = Más despacio
Slower = Más lento
It’s going = Se está rompiendo
Don’t breathe = No respires
It held together. Barely = Aguantó. Apenas
In one piece. Nobody at home will believe you = Enterito. En tu casa no te lo van a creer
And it’s crumbs. It always is = Y se hizo polvo. Siempre pasa
Eat it = Cómetelo
Eat the crumbs = Cómete las migajas
Drag the wrapper to the left, slowly = Arrastra la envoltura a la izquierda, despacio
Wrapper. Press the left arrow, slowly, to pull it off = Envoltura. Presiona la flecha izquierda, despacio, para quitarla
Another one = Otro
They’re hanging up another one = Están colgando otra
Tap when it swings past the middle = Toca cuando pase por el centro
Click when it swings past the middle = Haz clic cuando pase por el centro
Just air = Puro aire
Wait for it to come back = Espera a que regrese
Put the stick down = Suelta el palo
You grabbed a bagful = Agarraste una bolsa llena
# perfume, candles, records, books
Pick one to try = Elige uno para probar
Creosote, wet dust and a little lime. = Gobernadora, tierra mojada y un poco de limón.
The whole city smelled like this in August. = Así olía toda la ciudad en agosto.
Amber, vanilla and somebody’s car heater. = Ámbar, vainilla y la calefacción del carro de alguien.
Cold mint, cedar, laundry off the line. = Menta fría, cedro, ropa recién bajada del tendedero.
Roses, face powder and paper fans. = Rosas, polvo de maquillaje y abanicos de papel.
Black pepper, leather, burnt coffee. = Pimienta negra, piel, café quemado.
Papaya, coconut, sunscreen. = Papaya, coco, bloqueador.
Green pear and clean sheets. = Pera verde y sábanas limpias.
Vanilla, and then more vanilla. = Vainilla, y luego más vainilla.
Peony, and the ink still wet. = Peonía, y la tinta todavía fresca.
Sea salt, melon, chlorine. = Sal de mar, melón, cloro.
Cherries and fizz. = Cerezas y burbujas.
Plums, sugar, a warm kitchen. = Ciruelas, azúcar, una cocina calientita.
Lavender with the stems left on. = Lavanda con todo y tallos.
Lime peel and graham cracker. = Cáscara de limón y galleta de vainilla.
Ripe pear, a little honey. = Pera madura, un poco de miel.
Raspberries, leaves, sunburn. = Frambuesas, hojas, piel asoleada.
Cotton, steam, soap. = Algodón, vapor, jabón.
A chimenea two houses down. = Una chimenea a dos casas.
Cinnamon, coffee, warm milk. = Canela, café, leche tibia.
Sun and cotton. = Sol y algodón.
Clove, nutmeg, brown sugar. = Clavo, nuez moscada, azúcar morena.
Fir, sap and tape. = Pino, resina y cinta adhesiva.
Frosting, one second after the wish. = Betún, un segundo después del deseo.
Pop punk, played fast = Pop punk, tocado rápido
Accordion, bajo and a Saturday night = Acordeón, bajo y noche de sábado
Slow jam = Una lenta
Trance. Good with headlights = Trance. Va bien con los faros prendidos
Country, with steel guitar = Country, con guitarra de acero
Loud, then quiet, then loud = Fuerte, luego suave, luego fuerte
Headphones on. Pick a record = Ponte los audífonos. Elige un disco
Stopped = Detenido
Stop = Detener
Tap a ringtone = Toca un tono
Click a ringtone = Haz clic en un tono
Wind one up = Dale cuerda a una
A mystery = Misterio
Science fiction = Ciencia ficción
A western = Una del oeste
Romance = Romance
For small readers = Para lectores pequeños
Cooking = Cocina
The first page: = La primera página:
Read the first page of something = Lee la primera página de algo
Snow globes = Esferas de nieve
Snowman = Muñeco de nieve
Little house = Casita
The star on the mountain = La estrella de la montaña
It never snows like this = Nunca nieva así
Look at it go = Mira cómo cae
And again = Otra vez
Shake it = Agítala
What should it say? = ¿Qué debe decir?
Words to engrave = Texto para grabar
Key ring = Llavero
Locket = Relicario
Frame = Marco
Engrave it = Grábalo
Ready in an hour. Or right now = Listo en una hora. O ahorita mismo
Pick a color = Elige un color
Cherry = Cereza
Bubble gum = Chicle
Tangerine = Mandarina
Sky = Cielo
Grape = Uva
Take it off = Quítalo
Bare again = Sin color otra vez
It keeps mall time = Da la hora del mall
Digital = Digital
Diver = De buzo
Leather = De piel
Calculator = Con calculadora
# cards, paint, pictures, eyes, pans, television
Tap each card to turn it over = Toca cada tarjeta para voltearla
Five cards, no gum = Cinco tarjetas, sin chicle
A new pack of 2003 league cards = Un sobre nuevo de tarjetas de la liga 2003
Open a pack = Abre un sobre
Open another pack = Abre otro sobre
Once hit a ball over the grocery store. = Una vez voló la pelota por encima del supermercado.
Eats a whole lemon before every game. = Se come un limón entero antes de cada juego.
Was late to his own trading card photo. = Llegó tarde a la foto de su propia tarjeta.
Has never lost a staring contest. = Nunca ha perdido un duelo de miradas.
Drives the team bus, too. = También maneja el camión del equipo.
Throws left, bats right, sleeps sideways. = Lanza con la zurda, batea con la derecha, duerme atravesado.
Led the league in high fives. = Fue líder de la liga en chocar las manos.
Keeps a cricket in his locker. = Tiene un grillo en su casillero.
Collects hotel pens. = Colecciona plumas de hotel.
Afraid of the mascot. = Le tiene miedo a la mascota.
Can whistle two notes at once. = Puede silbar dos notas a la vez.
Stole home, gave it back. = Se robó el home y lo devolvió.
Paint something. It goes on the easel by the door = Pinta algo. Va en el caballete junto a la puerta
Canvas to paint on = Lienzo para pintar
Hang it up = Cuélgalo
It’s on the easel by the door = Está en el caballete junto a la puerta
Studio gray = Gris de estudio
Desert sunset = Atardecer en el desierto
Laser grid = Rayos láser
Autumn = Otoño
Pick a backdrop. Anyone standing with you is in the picture = Elige un fondo. Quien esté a tu lado sale en la foto
Your portrait = Tu retrato
Take the picture = Toma la foto
Take another = Toma otra
Hold down on the picture to keep it = Deja el dedo sobre la foto para guardarla
Right-click the picture to keep it = Haz clic derecho en la foto para guardarla
You may be holding it upside down. = Puede que lo tengas al revés.
You may be holding it upside down = Puede que lo tengas al revés
Eyes like a hawk = Vista de águila
Not bad from a food court = Nada mal para un food court
Frames are on your left = Los armazones están a tu izquierda
Which way does it point? = ¿Hacia dónde apunta?
Right = Derecha
Down = Abajo
Left = Izquierda
Up = Arriba
Try once more = Inténtalo una vez más
Try again = Inténtalo otra vez
Somebody has to test them = Alguien tiene que probarlos
Tap a glass = Toca una copa
Click a glass = Haz clic en una copa
A clerk is looking at you = Alguien de la tienda te está viendo
That was almost a song = Eso casi fue una canción
Channel down = Canal anterior
Channel up = Canal siguiente
Weather = El clima
Cooking hour = Hora de cocina
Late movie = Película de medianoche
Infomercial = Infomercial
# the photo booth
Photo booth = Cabina de fotos
It’s full. Try the other one = Está llena. Prueba la otra
Lean in = Acércate
Smile = Sonríe
Profile = De perfil
Duck = Agáchate
Turn around = Date la vuelta
Just you now = Ahora solo tú
Four pictures. Change your pose before each flash = Cuatro fotos. Cambia de pose antes de cada flash
Your strip of four pictures = Tu tira de cuatro fotos
Pose = Pose
Start = Empezar
Next pose = Siguiente pose
Developing… = Revelando…
Take four more = Toma otras cuatro
Hold down on the strip to keep it = Deja el dedo sobre la tira para guardarla
Right-click the strip to keep it = Haz clic derecho en la tira para guardarla
# the piercing chair
Ear piercing = Perforación de orejas
Somebody is in the chair. You’re next = Hay alguien en la silla. Sigues tú
One is plenty = Con una basta
Your hair covers them. A ponytail shows them off = Tu pelo los tapa. Con cola de caballo se lucen
Piercing is free. You pay for the studs = La perforación es gratis. Pagas los broqueles
Studs = Broqueles
Both ears = Las dos orejas
Which ear = Qué oreja
I’m ready = Adelante
Get up = Levántate
Stop at one = Déjalo en una
I changed my mind = Cambié de opinión
Gold balls = Bolitas doradas
Silver balls = Bolitas plateadas
Gold ball = bolita dorada
Silver ball = bolita plateada
Garnet = Granate
Amethyst = Amatista
Aquamarine = Aguamarina
Crystal = Cristal
Emerald = Esmeralda
Alexandrite = Alejandrita
Ruby = Rubí
Peridot = Peridoto
Sapphire = Zafiro
Rose = Rosa
Topaz = Topacio
Blue zircon = Circón azul
January = Enero
February = Febrero
March = Marzo
April = Abril
May = Mayo
June = Junio
July = Julio
August = Agosto
September = Septiembre
October = Octubre
November = Noviembre
December = Diciembre
# toys and games
No room here. Try the front of the store = Aquí no hay espacio. Prueba al frente de la tienda
Left thumb drives = El pulgar izquierdo maneja
W A S D or the arrows to drive = W A S D o las flechas para manejar
Put the car back = Deja el carro en su lugar
That’s as far as the signal reaches = Hasta ahí llega la señal
Tap when the marker is in the middle = Toca cuando la marca esté en el centro
Click when the marker is in the middle = Haz clic cuando la marca esté en el centro
Put the ball down = Deja el balón
It’s good = ¡Adentro!
Off the mark = Desviado
So close = Por poquito
No room on the floor here = Aquí no hay espacio en el piso
Too crowded at the pen = Hay mucha gente junto al corral
This one likes you = Le caíste bien a este
You are going to need a bigger yard = Vas a necesitar un patio más grande
Tap to pet = Toca para acariciar
Click to pet = Haz clic para acariciar
Say goodbye = Despídete
Extra firm = Extra firme
Nobody minds for five minutes = Por cinco minutos nadie dice nada
You could live here = Podrías vivir aquí
It isn’t even plugged in. It started anyway = Ni siquiera está conectada. Prendió de todos modos
Tap to go faster = Toca para ir más rápido
Click to go faster = Haz clic para ir más rápido
Back to 2 mph = De vuelta a 2 mph
Step off = Bájate
Cordless, 14.4 volts = Inalámbrico, 14.4 voltios
New heels. Listen to them click = Tacones nuevos. Oye cómo suenan
While you wait = En lo que esperas
Baby = Bebés
Video games = Videojuegos
Checkout = Cajas
Front of the store = Frente de la tienda
Ride-ons and playhouses = Montables y casitas
Bikes = Bicicletas
Main aisle = Pasillo principal
Middle of the store = Centro de la tienda
Stuffed animals = Peluches
Preschool = Preescolar
Learning = Aprendizaje
Dolls = Muñecas
Dress up = Disfraces
Arts and crafts = Manualidades
Board games = Juegos de mesa
Building sets = Juegos de construcción
Action figures = Figuras de acción
Cars and trucks = Carros y camiones
Sports = Deportes
Back to school = Regreso a clases
# correcting the mall
Closed shutter = Cortina cerrada
What was here? = ¿Qué había aquí?
what was here? = ¿qué había aquí?
you answered = ya respondiste
Remember something else? = ¿Recuerdas otra cosa?
Was this here? = ¿Esto estaba aquí?
The mall = El mall
We don’t know what was here in 2003. Do you? = No sabemos qué había aquí en 2003. ¿Tú sí?
What was different here in 2003? = ¿Qué era diferente aquí en 2003?
Was it like this in 2003? = ¿Así era en 2003?
It was in the mall, but this spot is a guess. Was it here? = Estaba en el mall, pero este lugar es aproximado. ¿Estaba aquí?
Send = Enviar
Sending… = Enviando…
Name of the store = Nombre de la tienda
What was here = Qué había aquí
What you remember = Lo que recuerdas
Anything else you remember? (optional) = ¿Recuerdas algo más? (opcional)
What did it look like? = ¿Cómo se veía?
What do you remember? = ¿Qué recuerdas?
Yes, this is right = Sí, así era
No, something else was here = No, aquí había otra cosa
Right store, but it looked different = Es la tienda, pero se veía diferente
Thank you. Your answer was sent = Gracias. Tu respuesta se envió
That is a lot of answers at once. Try again in an hour = Son muchas respuestas de una vez. Inténtalo de nuevo en una hora
That didn’t send. Check your connection and try again = No se envió. Revisa tu conexión e inténtalo de nuevo
Only the person who runs this mall sees your answer. = Tu respuesta solo la ve quien administra este mall.
You didn’t give a name. = No diste tu nombre.
Change your answer = Cambia tu respuesta
# the small print at the end of the menu
The outline is the mapped building footprint. = El contorno es la huella del edificio tal como aparece en los mapas.
Courts, corridors and storefront order follow a mall directory photographed in 2018, checked against an older store listing and photos, then corrected by someone who shopped here in 2003, including how broad the halls are. = Las plazas, los pasillos y el orden de los locales siguen un directorio del mall fotografiado en 2018, comparado con una lista de tiendas más antigua y con fotos, y luego corregido por alguien que compraba aquí en 2003, incluido el ancho de los pasillos.
Tenants changed between 2003 and then, so some names may be early or late, and a spot marked as a guess is only that. = Las tiendas cambiaron entre 2003 y esa fecha, así que algunos nombres pueden ser de antes o de después, y un lugar marcado como aproximado es solo eso.
A closed shutter is a storefront whose 2003 tenant is unknown. = Una cortina cerrada es un local del que no se sabe qué tienda tenía en 2003.
If you remember, stop in front of it, or in front of any store that looks wrong, and say so. = Si te acuerdas, párate enfrente, o enfrente de cualquier tienda que se vea mal, y dínoslo.
Outside, the lots, roads and neighboring buildings follow today's street map, with a few businesses that may not have been there in 2003. = Afuera, los estacionamientos, las calles y los edificios vecinos siguen el mapa de hoy, con algunos negocios que quizá no estaban ahí en 2003.
How their lots, roofs and planting look is a guess, and so are the filling station, the warehouses by the tracks, the billboard and what grows where. = Cómo se ven sus estacionamientos, techos y plantas es una suposición, y también lo son la gasolinera, las bodegas junto a las vías, el espectacular y lo que crece en cada lugar.
The freight train on the line along Doniphan Drive passes every seven minutes, which is made up. = El tren de carga de la vía junto a Doniphan Drive pasa cada siete minutos, y eso es inventado.
The mountains, Mount Cristo Rey and the ASARCO stacks sit at their true compass directions, drawn about a third taller than life, and the statue larger still. = Las montañas, Mount Cristo Rey y las chimeneas de ASARCO están en su dirección real, dibujadas un tercio más altas de lo que son, y la estatua todavía más grande.
Where each department store had its outside doors, and the slope of the ground, are guesses, as is the way departments are arranged inside them. = Dónde tenía cada tienda departamental sus puertas a la calle y la pendiente del terreno son suposiciones, igual que el acomodo de los departamentos por dentro.
The look of the food court train is a guess. = El aspecto del tren del food court es una suposición.
The front of the main entrance and its horse follow a 2018 photo. = La fachada de la entrada principal y su caballo siguen una foto de 2018.
So does the garden court under the food court, though its planting, its benches and which escalator went up are guesses. = También la plaza con jardín debajo del food court, aunque sus plantas, sus bancas y cuál escalera eléctrica subía son suposiciones.
The glass stands there in 2018 are left out, since it is remembered as an open plaza. = Los puestos de vidrio que había ahí en 2018 no están, porque se recuerda como una plaza abierta.
At the main entrance, the right end of the front, its measurements and the water behind the horse are guesses too. = En la entrada principal también son suposiciones el extremo derecho de la fachada, sus medidas y el agua detrás del caballo.
The food court entrance follows a 2017 photo. = La entrada del food court sigue una foto de 2017.
A 1988 article counted two outdoor fountains and described a 25-foot water wall over lit glass cubes; putting it beside these doors is a match with that photo, and its basin is a guess. = Un artículo de 1988 contó dos fuentes afuera y describió un muro de agua de 25 pies sobre cubos de vidrio iluminados; ponerlo junto a estas puertas coincide con esa foto, y su pila es una suposición.
The bars, lattice, spotlights and loudspeakers in the skylights follow 2018 photos too, though how many there were along each hall is a guess. = Las barras, el enrejado, los reflectores y las bocinas de los tragaluces también siguen fotos de 2018, aunque cuántos había en cada pasillo es una suposición.
So do the tent over the court outside Sears and the outside of the store, with its corners of dark glass. = También la carpa sobre la plaza afuera de Sears y el exterior de la tienda, con sus esquinas de vidrio oscuro.
The photos show one of its long walls; the other is drawn to match, and which corners had doors is a guess. = Las fotos muestran una de sus paredes largas; la otra se dibujó igual, y qué esquinas tenían puertas es una suposición.
The glass shops hanging over the two big courts follow 2018 photos; Mr. Hats is remembered as one of them and an ice cream place near Claire's as another, but which one Mr. Hats had, and what the others sold, is a guess. = Las tiendas de vidrio que cuelgan sobre las dos plazas grandes siguen fotos de 2018; se recuerda que Mr. Hats era una de ellas y que había una nevería cerca de Claire's, pero cuál era la de Mr. Hats, y qué vendían las demás, es una suposición.
What there is to do in each store is invented to fit what it sold: the clothes, menus, records, games, books, trading cards and scents are all made up. = Lo que se puede hacer en cada tienda se inventó de acuerdo con lo que vendía: la ropa, los menús, los discos, los juegos, los libros, las tarjetas y los aromas son inventados.
So are the floor machines that come out after closing and the people who walk laps in the morning. = También las máquinas de pulir que salen después de cerrar y la gente que camina vueltas en la mañana.
So are the looks of the coin-operated rides, cash machines and stroller stand. = También el aspecto de los juegos de monedas, los cajeros automáticos y el puesto de carriolas.
The coin funnels are remembered by the same shopper. = Los embudos de monedas los recuerda la misma persona.
So are the massage chairs in front of The Greenery and the mirror wall under the escalator in the corner court, with more of them along it, though how many there were, exactly where they stood and how they looked are guesses. = También los sillones de masaje frente a The Greenery y la pared de espejo bajo la escalera eléctrica del patio de la esquina, con más sillones a lo largo, aunque cuántos había, dónde estaban exactamente y cómo eran son suposiciones.
Simon built this mall, and its other one in El Paso, Cielo Vista, lists coin wells that raise money for Simon’s youth foundation, so these may have been the same kind; where they stood, how they looked and what the signs said are guesses. = Simon construyó este mall, y su otro mall en El Paso, Cielo Vista, menciona embudos de monedas que juntan dinero para la fundación juvenil de Simon, así que estos pudieron ser iguales; dónde estaban, cómo se veían y qué decían los letreros son suposiciones.
A day here lasts 24 minutes and is the same for everybody: late August, with the sun and a full moon on their true paths over El Paso. = Un día aquí dura 24 minutos y es el mismo para todos: finales de agosto, con el sol y la luna llena en su recorrido real sobre El Paso.
The stores close at 11 and open at 7, longer hours than the real ones, so the night isn’t too long. = Las tiendas cierran a las 11 y abren a las 7, un horario más largo que el real, para que la noche no se haga eterna.
The star and letters beside the main doors, and the tiled signs by the road, follow old photos in the El Paso Museum of History’s online collection. = La estrella y las letras junto a las puertas principales, y los letreros de azulejo junto a la calle, siguen fotos antiguas de la colección en línea del El Paso Museum of History.
Those were taken in daylight, so how the signs looked lit up is a guess, and so is where the road signs stood. = Esas fotos son de día, así que cómo se veían los letreros encendidos es una suposición, y también dónde estaban los de la calle.
The mall walkers and everything they say are made up, and so is what the couple in the matching shirts says. = Los caminantes del mall y todo lo que dicen son inventados, y también lo que dice la pareja de las camisetas iguales.
The six movies at the AMC are made up for this mall, in the spirit of the summer of 2003, and so are their posters. = Las seis películas del AMC se inventaron para este mall, con el espíritu del verano de 2003, y también sus pósters.
The theater did have six screens, but how the lobby, the hall and the auditoriums were laid out is a guess. = El cine sí tenía seis salas, pero cómo estaban acomodados el vestíbulo, el pasillo y las salas es una suposición.
Across Mesa Hills Drive, Toys R Us is placed from the city’s aerial photograph of 2003: the building, its rows of stalls, the way over from the mall, even which stalls had cars in them. = Del otro lado de Mesa Hills Drive, Toys R Us está ubicado según la foto aérea de la ciudad de 2003: el edificio, sus filas de cajones, el paso desde el mall y hasta qué cajones tenían carro.
The climb up to it follows survey heights. = La subida sigue las alturas medidas del terreno.
The photo shows only its roof, so the front, the signs and everything inside are guesses, and the toys are made up. = La foto solo muestra el techo, así que el frente, los letreros y todo lo de adentro son suposiciones, y los juguetes son inventados.
The hot air balloons in the food court lot were never there. = Los globos aerostáticos del estacionamiento del food court nunca existieron.
They are here so you can see the whole mall at once. = Están aquí para que puedas ver todo el mall de una vez.
What stands on its roof is a guess, and the skylights are clearer from above than they really were. = Lo que hay en el techo es una suposición, y los tragaluces se ven más claros desde arriba de lo que eran en realidad.
The big store beside it had an empty lot that year and stands closed here. = La tienda grande de al lado tenía el estacionamiento vacío ese año y aquí está cerrada.
Not affiliated with the mall or any store. = Sin relación con el mall ni con ninguna tienda.
`;
for (const l of WORDS.split('\n')) { const i = l.indexOf(' = '); if (l[0] !== '#' && i > 0) LANG.dict.set(l.slice(0, i), l.slice(i + 3)); }

// ---- names, colors and times that go inside a sentence ------------------------------------------------------------------------------------------
const lowEs = s => s.replace(/^\p{Lu}(?!\p{Lu})/u, c => c.toLowerCase()), capEn = s => s.replace(/^[a-z]/, c => c.toUpperCase());
const wordEs = s => LANG.dict.get(s) ?? LANG.dict.get(capEn(s)) ?? s;                                    // one name, or the same back
const atEs = t => (/^1(:|\s|$)/.test(t) ? 'la ' : 'las ') + t;                                          // "7 AM": las 7 AM
const toEs = s => s.startsWith('el ') ? 'al ' + s.slice(3) : 'a ' + s;
const WHOES = { him: 'él', her: 'ella', They: 'Esa persona', them: 'la pareja', 'your dama': 'tu dama', 'your chambelán': 'tu chambelán', 'this shopper': 'esta persona', 'the clerk': 'quien atiende', 'the waiter': 'el mesero' }, whoEs = n => Object.hasOwn(WHOES, n) ? WHOES[n] : n, bothEs = n => n.replace(/ and (?!.* and )/, ' y ');
const COLORES = {      // one, one (feminine), several, several (feminine). The rest never change
  black: 'negro negra negros negras', white: 'blanco blanca blancos blancas', red: 'rojo roja rojos rojas', gold: 'dorado dorada dorados doradas', silver: 'plateado plateada plateados plateadas', purple: 'morado morada morados moradas', blue: 'azul azul azules azules', green: 'verde verde verdes verdes', gray: 'gris gris grises grises',
};
const hueEs = (c, k) => COLORES[c.toLowerCase()] ? COLORES[c.toLowerCase()].split(' ')[k] : lowEs(wordEs(c));
const WORNES = {      // what comes in many colors: its name, which form of the color, what goes after it
  cap: ['Gorra', 1], 'cap, backwards': ['Gorra', 1, ' al revés'], visor: ['Visera', 1], 'bucket hat': ['Gorro pescador', 0], beanie: ['Gorro tejido', 0], 'cowboy hat': ['Sombrero vaquero', 0], fedora: ['Sombrero fedora', 0], 'sun hat': ['Sombrero de playa', 0], 'newsboy cap': ['Boina', 1], headband: ['Diadema', 1], 'hair bow': ['Moño', 0], tiara: ['Tiara', 1], 'cat ears': ['Orejas de gato', 3], flower: ['Flor', 1], headphones: ['Audífonos', 2],
  'running shoes': ['Tenis para correr', 2], 'skate shoes': ['Tenis de skate', 2], 'high-tops': ['Tenis de bota', 2], 'cowboy boots': ['Botas vaqueras', 3], heels: ['Tacones', 2], loafers: ['Mocasines', 2], sandals: ['Sandalias', 3], 'quince dress': ['Vestido de quinceañera', 0],
};
const wornEs = (c, n) => { const w = WORNES[n]; return w[0] + ' ' + hueEs(c, w[1]) + (w[2] || ''); };
const CARES = { car: 'este carro', SUV: 'esta camioneta', truck: 'esta pickup' }, EARES = { 'left ear': 'oreja izquierda', 'right ear': 'oreja derecha', 'both ears': 'las dos orejas' };
const SIDES = { north: 'norte', south: 'sur', east: 'este', west: 'oeste' }, plainDoor = s => s.replace(/, (north|south|east|west) doors$/, (_, d) => ', puertas ' + SIDES[d]);
const placeEs = s => {                          // where somebody is
  let m; if (m = s.match(/^(.+), (upper|lower)$/)) return wordEs(m[1]) + (m[2] === 'upper' ? ', planta alta' : ', planta baja'); if (m = s.match(/^Toys R Us, (.+)$/)) return 'Toys R Us, ' + lowEs(aisleEs(capEn(m[1]))); return wordEs(s);
};
const aisleEs = s => { const m = s.match(/^Aisle (\d+), (.+)$/); return m ? 'Pasillo ' + m[1] + ', ' + lowEs(wordEs(m[2])) : wordEs(s); };
const BOCADOS = { bite: 'un bocado', sip: 'un trago' }, DOINGS = /^(Walking laps|Walking|Helping the lost couple|Up in a balloon|Polishing|Riding along|Driving|On the [^,]+)(?: with (.+?))?(?:, (.+))?$/;

// ---- messages with something in them --------------------------------------------------------------------------------------------------------------------
const TIMES = '\\d+(?::\\d+)? [AP]M', T_ = (a, b = '') => new RegExp('^' + a + '(' + TIMES + ')' + b + '$');
const COLORS_ = 'Black|White|Red|Navy|Blue|Green|Gold|Maroon|Gray|Brown|Tan|Pink|Purple|Orange|Turquoise|Cream|Lavender|Light blue|Royal blue|Silver';
const SHAPES = [
  // clock and doors
  [T_('It’s ', '\\.'), (m, t) => (t[0] === '1' && t[1] === ':' ? 'Es ' : 'Son ') + atEs(t) + '.'], [new RegExp('^It’s (' + TIMES + ') and the stores close at (\\d+)\\.$'), (m, t, h) => (/^1:/.test(t) ? 'Es ' : 'Son ') + atEs(t) + ' y las tiendas cierran a las ' + h + '.'],
  [/^The stores open again at (\d+), but the halls and the movies never close\.$/, (m, h) => 'Las tiendas vuelven a abrir a las ' + h + ', pero los pasillos y el cine nunca cierran.'],
  [/^(.+) is closed\. The doors stay open until you leave$/, (m, n) => n + ' ya cerró. Las puertas siguen abiertas hasta que salgas'], [/^(.+) is closed\. The gate stays up until you leave$/, (m, n) => n + ' ya cerró. La cortina sigue arriba hasta que salgas'], [T_('(.+) is closed\\. It opens at '), (m, n, t) => n + ' ya cerró. Abre a ' + atEs(t)],
  [T_('Stores on this level, open until '), (m, t) => 'Tiendas de esta planta, abiertas hasta ' + atEs(t)], [T_('Stores on this level, closed until '), (m, t) => 'Tiendas de esta planta, cerradas hasta ' + atEs(t)], [T_('open until '), (m, t) => 'abierto hasta ' + atEs(t)], [T_('opens at '), (m, t) => 'abre a ' + atEs(t)], [T_('after '), (m, t) => 'después de ' + atEs(t)],
  [new RegExp('^(' + TIMES + ') to (' + TIMES + ')$'), (m, a, b) => 'de ' + a + ' a ' + b], [T_('The train starts again at '), (m, t) => 'El tren vuelve a salir a ' + atEs(t)], [T_('The carnival opens at '), (m, t) => 'El carnaval abre a ' + atEs(t)],
  [T_('They come in at ', ', by the food court doors'), (m, t) => 'Entran a ' + atEs(t) + ', por las puertas del food court'], [T_('They start at ', ', by the food court doors'), (m, t) => 'Empiezan a ' + atEs(t) + ', por las puertas del food court'], [T_('They come out after '), (m, t) => 'Salen después de ' + atEs(t)], [T_('For the night crew\\. It’s yours after '), (m, t) => 'Es para el turno de noche. Es tuya después de ' + atEs(t)],
  [new RegExp('^The balloons fly from (' + TIMES + ') to (' + TIMES + ')$'), (m, a, b) => 'Los globos vuelan de ' + a + ' a ' + b], [T_('balloons fly from '), (m, t) => 'los globos vuelan desde ' + atEs(t)],
  // under the clock
  [/^facing (.+)$/, (m, n) => 'mirando hacia ' + wordEs(n)], [/^by the food court$/, () => 'cerca del food court'], [/^by the (main|northwest) entrance$/, (m, k) => 'cerca de la entrada ' + (k === 'main' ? 'principal' : 'noroeste')], [/^by (.+)$/, (m, n) => 'cerca de ' + plainDoor(n)],
  [/^([\d.]+%) of this hall shines$/, (m, p) => 'brilla el ' + p + ' de este pasillo'], [/^([\d.]+%) of the mall shines$/, (m, p) => 'brilla el ' + p + ' del mall'], [/^riding with (.+), ([\d.]+%) of the mall shines$/, (m, n, p) => 'con ' + n + ', brilla el ' + p + ' del mall'],
  [/^(\d+) ft up$/, (m, n) => 'a ' + n + ' pies de altura'], [/^lifting off in (\d+) s$/, (m, n) => 'despega en ' + n + ' s'], [/^next balloon in (\d+) s$/, (m, n) => 'próximo globo en ' + n + ' s'], [/^next ride in (\d+) s$/, (m, n) => 'próximo viaje en ' + n + ' s'], [/^starts in (\d+) s$/, (m, n) => 'empieza en ' + n + ' s'], [/^getting on in (\d+) s$/, (m, n) => 'subes en ' + n + ' s'],
  [/^(\d+) darts? left, (\d+) popped$/, (m, a, b) => (a === '1' ? 'queda 1 dardo' : 'quedan ' + a + ' dardos') + ', ' + b + (b === '1' ? ' reventado' : ' reventados')], [/^([\d,]+) ft to her$/, (m, n) => 'ella está a ' + n + ' pies'], [/^([\d,]+) ft to (.+)$/, (m, n, p) => n + ' pies a ' + p],
  [/^([\d,]+) steps(?:, (\d+) laps?)?(?:, with (.+))?$/, (m, n, l, w) => n + (n === '1' ? ' paso' : ' pasos') + (l ? ', ' + l + (l === '1' ? ' vuelta' : ' vueltas') : '') + (w ? ', con ' + bothEs(w) : '')], [/^with (.+)$/, (m, n) => 'con ' + bothEs(n)], [/^waiting for (.+)$/, (m, n) => 'esperando a ' + n],
  // balloons and the carnival
  [/^The balloon will arrive soon(?:, about (\d+) s)?(\. Wait on the mat)?$/, (m, n, w) => 'El globo llega pronto' + (n ? ', en unos ' + n + ' s' : '') + (w ? '. Espera en el tapete' : '')], [/^You’re next in line for (.+)$/, (m, r) => 'Sigues tú para ' + wordEs(r)], [/^Order at (.+)$/, (m, n) => 'Pide en ' + n], [/^Ride (the .+)$/, (m, r) => 'Súbete ' + toEs(wordEs(r))],
  [/^(\d+) balloons?\. The bear is yours, if you can carry it$/, (m, n) => n + ' globos. El oso es tuyo, si lo puedes cargar'], [/^(\d+) balloons\. You won an? (.+) (cowboy hat)$/, (m, n, c, h) => n + ' globos. Ganaste un ' + lowEs(wornEs(c, h))], [/^(\d+) balloons?\. Three wins a prize$/, (m, n) => n + (n === '1' ? ' globo' : ' globos') + '. Con tres ganas premio'],
  // people
  [/^(\d+) here$/, (m, n) => n + ' aquí'], [/^(\d+) of (\d+)$/, (m, a, b) => a + ' de ' + b], [/^(.+) \(you\)$/, (m, n) => n + ' (tú)'], [/^High five (.+)$/, (m, n) => 'Chócala con ' + n], [/^Walk with (.+)$/, (m, n) => 'Camina con ' + n], [/^Say goodbye to (.+)$/, (m, n) => 'Despídete de ' + n], [/^With (.+)$/, (m, n) => 'Con ' + n], [/^Walking with ([^,]+)$/, (m, n) => 'Caminando con ' + n], [/^Hop on with (.+)$/, (m, n) => 'Súbete con ' + n],
  [/^Asked (.+) to walk with you$/, (m, n) => 'Invitaste a ' + n + ' a caminar contigo'], [/^(.+) wants to walk with you$/, (m, n) => n + ' quiere caminar contigo'], [/^(.+) is walking with you$/, (m, n) => n + ' va caminando contigo'], [/^(.+) didn’t answer$/, (m, n) => n + ' no contestó'], [/^(.+) stopped walking$/, (m, n) => whoEs(n) + ' dejó de caminar'], [/^(.+) went somewhere else$/, (m, n) => whoEs(n) + ' se fue a otro lado'],
  [/^(.+) walked in$/, (m, n) => n + ' entró'], [/^(.+) left$/, (m, n) => whoEs(n) + ' se fue'], [/^(.+) left you hanging$/, (m, n) => n + ' te dejó con la mano arriba'], [/^Your hand is up\. Waiting for (.+)$/, (m, n) => 'Tienes la mano arriba. Esperando a ' + n], [/^(.+) wants a high five$/, (m, n) => n + ' quiere chocarla contigo'], [/^(.+) squeezed in$/, (m, n) => n + ' se metió contigo'],
  [/^(.+) is up in a balloon\. Take the next one$/, (m, n) => n + ' anda en un globo. Súbete al siguiente'], [/^(.+) is on (the .+)$/, (m, n, r) => n + ' está en ' + wordEs(r)], [/^Can't get to (.+) right now$/, (m, n) => 'No se puede llegar con ' + whoEs(n) + ' en este momento'], [/^(.+) is already helping them$/, (m, n) => n + ' ya los está ayudando'], [/^(.+) is helping$/, (m, n) => n + ' está ayudando'],
  [/^Stop by (.+) and they can hop on$/, (m, n) => 'Párate junto a ' + n + ' para que se suba'], [/^(.+) is polishing the floors\. Walk up to hop on$/, (m, n) => n + ' está puliendo los pisos. Acércate para subirte'], [/^Hold on\. (.+) is driving$/, (m, n) => 'Agárrate. ' + n + ' va manejando'], [/^Morning\. You polished ([\d,]+) square feet$/, (m, n) => 'Buenos días. Puliste ' + n + ' pies cuadrados'], [/^(.+), (upper|lower) level: done\.$/, (m, z, l) => wordEs(z) + (l === 'upper' ? ', planta alta' : ', planta baja') + ': listo.'],
  // the mariachi
  [/^playing until (\d+ [AP]M)$/, (m, h) => 'toca hasta las ' + h], [/^from (\d+ [AP]M) to (\d+ [AP]M)$/, (m, a, b) => 'de ' + a + ' a ' + b],
  // New Year's Eve
  [/^Clink glasses with (.+)$/, (m, n) => 'Brinda con ' + whoEs(n)], [/^midnight in (\d+) (s|min)$/, (m, n, u) => 'medianoche en ' + n + ' ' + u], [/^Your glass is up\. Waiting for (.+)$/, (m, n) => 'Tienes la copa en alto. Esperando a ' + n], [/^(.+) wants to clink glasses$/, (m, n) => n + ' quiere brindar contigo'], [/^Cheers, (.+)!$/, (m, n) => '¡Salud, ' + n + '!'], [/^It’s midnight in El Paso for real\. Welcome to (\d+)$/, (m, y) => 'Es medianoche de verdad en El Paso. Bienvenidos al ' + y],
  // food
  [/^Share a (bite|sip) with (.+)$/, (m, b, n) => 'Comparte ' + BOCADOS[b] + ' con ' + whoEs(n)], [/^You hold it out for (.+)$/, (m, n) => 'Se lo ofreces a ' + n], [/^Take a (bite|sip) from (.+)$/, (m, b, n) => 'Acepta ' + BOCADOS[b] + ' de ' + n], [/^(.+) wants to share(?:: (.+))?$/, (m, n, f) => n + ' te quiere compartir' + (f ? ': ' + lowEs(wordEs(f)) : '')], [/^(.+) is too far away$/, (m, n) => n + ' está muy lejos'], [/^(.+) didn’t take it$/, (m, n) => n + ' no lo tomó'],
  [/^(.+) took a (bite|sip)$/, (m, n, b) => n + ' tomó ' + BOCADOS[b]], [/^You had a (bite|sip) of (.+)’s (.+)$/, (m, b, n, f) => 'Probaste lo de ' + n + ': ' + lowEs(wordEs(f))], [/^(\d+) ounces\. (.+?)(, with chile)?$/, (m, n, l, c) => n + ' onzas. ' + l + (c ? ', con chile' : '')], [/^(\$[\d.]+) worth of candy$/, (m, p) => p + ' de dulces'],
  // in the stores
  [/^Take off: (.+)$/, (m, n) => 'Quítate ' + lowEs(es(n))], [/^Skin tone (\d+)$/, (m, n) => 'Tono de piel ' + n], [new RegExp('^(' + COLORS_ + ') (' + Object.keys(WORNES).join('|') + ')$'), (m, c, n) => wornEs(c, n)],
  [/^(.+?)(?: for ([A-Z][a-z]+))?, (left ear|right ear|both ears)$/, (m, s, mo, e) => s.endsWith(' studs') ? 'Broqueles: ' + lowEs(wordEs(s.slice(0, -6))) + ', ' + EARES[e] : wordEs(s) + (mo ? ', de ' + lowEs(wordEs(mo)) : '') + ', ' + EARES[e]], [/^(.+) studs$/, (m, s) => 'Broqueles: ' + lowEs(wordEs(s))],
  [/^“(.+)” by ([^.]+)\. (.+)\.$/, (m, a, b, g) => '“' + a + '” de ' + b + '. ' + es(g) + '.'], [/^(\d+) of 24 in your binder$/, (m, n) => n + ' de 24 en tu carpeta'], [/^(\d+) home runs\.$/, (m, n) => n + ' jonrones.'], [/^You read the (20\/\d+) line$/, (m, n) => 'Leíste la línea ' + n], [/^(Pan|Glass) (\d+)$/, (m, k, n) => (k === 'Pan' ? 'Sartén ' : 'Copa ') + n], [/^Channel (\d+)$/, (m, n) => 'Canal ' + n],
  [/^Picture (\d) of 4\. (\d)$/, (m, a, b) => 'Foto ' + a + ' de 4. ' + b], [/^Play (.+)$/, (m, n) => 'Juega ' + n], [/^(\d+) in a row(, your best)?$/, (m, n, b) => n + (b ? ' seguidas, tu récord' : ' seguidas')], [/^Drive this (car|SUV|truck)$/, (m, c) => 'Maneja ' + CARES[c]], [/^(.+), a short film by (.+)$/, (m, n, b) => n + ', cortometraje de ' + b.replace(' and ', ' y ')], [/^(The Sidewalk Artist), by (.+)$/, (m, n, b) => n + ', de ' + b.replace(' and ', ' y ')],
  // correcting the mall
  [/^Where was (.+), if you know\? \(optional\)$/, (m, n) => '¿Dónde estaba ' + n + ', si sabes? (opcional)'], [/^Only the person who runs this mall sees your answer, with your name, (.+)\.$/, (m, n) => 'Tu respuesta, con tu nombre, ' + n + ', solo la ve quien administra este mall.'],
  // places
  [/^(.+), (north|south|east|west) doors$/, m => plainDoor(m)], [/^Aisle \d+, .+$/, m => aisleEs(m)], [/^Toys R Us, .+$/, m => placeEs(m)], [/^(.+), (upper|lower)$/, m => placeEs(m)], [/^(Main|Northwest) entrance$/, (m, k) => k === 'Main' ? 'Entrada principal' : 'Entrada noroeste'], [/^Food court entrance$/, () => 'Entrada del food court'],
  [DOINGS, (m, d, n, p) => (LANG.dict.get(d) || 'En ' + wordEs(d.slice(3))) + (n ? ' con ' + n : '') + (p ? ', ' + placeEs(p) : '')],
];
for (const q of SHAPES) q[0] = new RegExp(q[0].source.replace(/\(\.\+(\??)\)/g, '((?:(?![.?!] ).)+$1)'), q[0].flags);      // a name never runs on into the next sentence
const MR = /\bMr\. /g, mrs = s => s.replace(/\u00a0/g, ' ');
// a whole message, one with something in it, several joined by dots or commas, or sentence by sentence. Whatever nobody translated comes back as it was
function es(t) {
  const s = t.trim(); if (!s || !/\p{L}{2}/u.test(s)) return t; let r = LANG.dict.get(s); if (r !== undefined) return t.replace(s, () => r); if (s.startsWith('✓ ')) return '✓ ' + es(s.slice(2));
  if (s.includes(' · ')) return s.split(' · ').map(es).join(' · '); const k = s.replace(MR, 'Mr.\u00a0'); for (const [q, f] of SHAPES) { const m = k.match(q); if (m) return mrs(f(...m)); }
  if (/[^.]\.$/.test(s) && !/[.?!] /.test(k)) { const a = s.slice(0, -1), b = es(a); if (b !== a) return b + '.'; }
  const L = k.split(/([.?!…]”?) (?=[\p{Lu}¿¡“\d])/u); if (L.length > 1) { let o = ''; for (let i = 0; i < L.length; i += 2) { const a = es(mrs(L[i] + (L[i + 1] || ''))); o += i ? ' ' + a.replace(/^\p{Ll}/u, c => c.toUpperCase()) : a; } return o; }
  const C = s.split(', '); if (C.length > 1 && C.every(c => LANG.dict.has(c))) return C.map(c => LANG.dict.get(c)).join(', ');
  LANG.missed.add(s); return t;
}
const say2 = t => LANG.es ? es(t) : t;            // for what is drawn or handed on instead of put on the page: the map's labels, an invitation

// ---- the page -----------------------------------------------------------------------------------------------------------------------------------------------
// left alone: what people typed or are called (data-raw, only the text right in it), a book's page and a trading card (part of the mall)
const RAWS = '.page,.tc,script,style,textarea', ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
function textEs(n) {
  const p = n.parentElement, w = LANG.seen.get(n), v = n.data; if (!p || w && w.out === v || p.dataset.raw !== undefined || p.closest(RAWS)) return; const out = es(v); LANG.seen.set(n, { en: v, out }); if (out !== v) n.data = out;
}
function attrsEs(e) { if (e.closest('.tc')) return; const w = LANG.attrs.get(e) || {}; for (const a of ATTRS) { const v = e.getAttribute(a); if (v === null || w[a] && w[a].out === v) continue; const out = es(v); w[a] = { en: v, out }; LANG.attrs.set(e, w); if (out !== v) e.setAttribute(a, out); } }
function eachText(root, f, g) { if (root.nodeType === 3) { f(root); return; } if (root.nodeType !== 1) return; g(root); const W = document.createTreeWalker(root, 5); for (let n; n = W.nextNode();) n.nodeType === 3 ? f(n) : g(n); }
const enText = e => { const n = e.firstChild, w = LANG.es && n && LANG.seen.get(n); return w && w.out === n.data ? w.en : e.textContent; };      // what the game itself wrote there
function setLang(on) {
  LANG.es = on; try { localStorage.setItem('spm-lang', on ? 'es' : 'en'); } catch (e) { } document.documentElement.lang = on ? 'es' : 'en'; const body = document.body;
  if (on) {
    eachText(body, textEs, attrsEs); LANG.eye ??= new MutationObserver(L => { for (const m of L) { if (m.type === 'childList') { for (const n of m.addedNodes) eachText(n, textEs, attrsEs); } else if (m.type === 'attributes') attrsEs(m.target); else textEs(m.target); } });
    LANG.eye.observe(body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  } else {
    if (LANG.eye) LANG.eye.disconnect(); eachText(body, n => { const w = LANG.seen.get(n); if (w && w.out === n.data) n.data = w.en; LANG.seen.delete(n); }, e => { const w = LANG.attrs.get(e); if (!w) return; for (const a in w) if (e.getAttribute(a) === w[a].out) e.setAttribute(a, w[a].en); LANG.attrs.delete(e); });
  }
  for (const b of document.querySelectorAll('.lang button')) b.setAttribute('aria-pressed', (b.lang === 'es') === on); if (typeof drawMap === 'function' && document.getElementById('sheet').classList.contains('on')) drawMap();
}
for (const b of document.querySelectorAll('.lang button')) b.onclick = () => { if ((b.lang === 'es') !== LANG.es) setLang(b.lang === 'es'); };
{ let l = null; try { l = localStorage.getItem('spm-lang'); } catch (e) { } setLang(l === 'es'); }
