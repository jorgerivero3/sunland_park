# Sunland Park Mall, 2003

A walkable 3D version of Sunland Park Mall in El Paso, Texas, laid out the way it was around 2003. Stroll both levels, ride the escalators and the food court train, try things on and order food in the stores, take a car around the parking lots, or cross Mesa Hills Drive to Toys R Us.

## Run it

    npm install
    npm run dev

Then go to http://localhost:8000. There is no build step. three.js r160 (MIT license) is in `vendor/`, with its version in the file's name because browsers keep that folder for a year: a new version needs a new name.

## Opening quickly

The whole mall is built in the browser each time, which is a few seconds of work on a computer and several times that on a cheaper phone. What keeps it short:

- `init` in `js/main.js` works in steps with `await breathe()` between them, so the page keeps responding and the button fills up. Nothing else in the game may run until it is done.
- `readyCard` sends the pictures and the graphics programs to the graphics card before the button turns into "Walk in". The programs go all at once, because most phones can prepare several side by side.
- The Toys R Us sign is painted just after that, since nobody sees it from where they come in.
- A phone that draws slowly gets a smaller picture after a few seconds (`TIERS`).

Under Events in the Vercel project, "Front door" says how long it takes people, and can be split by operating system.

## Multiplayer

Pick a name and a look and walk in: everyone in the same mall sees each other. A look is a body shape (masc, androgynous or femme), hair, skin and a shirt, and any hair goes with any shape. It can be changed any time from the menu. There is one public mall for everybody, and private malls for up to 30 people that only those with the link can enter. A page draws up to 40 other people at once; anyone past that is counted and gets a figure when somebody leaves. Start one from the menu under "People here". If the server can't be reached, the game carries on alone.

People can do a few things together: go for a walk across the mall, high five (both have to raise a hand), share a bite of food, hop on the back of a friend's floor polisher, polish the same floor, and walk laps in the same group. The menu says what each person is up to, and tapping a name takes you to them.

The server is one Vercel Function, `api/live.js`, that holds a WebSocket per player. A player exists only while connected and nothing about them is stored, apart from corrections they choose to send and the counts of visits (both below). Names are checked on the server. The one thing it keeps about play is the polish on the floors, as lines without names, until noon in the mall. With Redis that survives a server being replaced; it expires within 25 minutes.

**Redis (recommended).** Vercel can put two players on different servers, and then they won't see each other. A Redis database links the servers. In the Vercel project, open Storage, add Upstash for Redis, connect it to this project, and redeploy. The function finds `REDIS_URL` or `KV_URL` by itself. A server whose line to Redis dies would be a mall of its own, so while anyone is connected each server listens for its own voice through Redis every few seconds and opens a new line when it hears nothing (`api/_link.js`). The log then says `redis: no answer, starting a new line`.

**Check it.** Open `/live-check.html` on the site. Eight pretend players join a mall of their own and report whether they can see each other. `/api/check` runs the same test from Vercel and answers in JSON; with Redis attached, half its players come in through a second server.

**Tests.** `npm test`. Set `TEST_REDIS=redis://localhost:6379` to include the tests with two servers.

## Spanish

English or Español is a switch on the opening screen and in the menu, and the browser remembers it. It changes what the game says to you: buttons, menus, hints and messages. The mall itself stays as it was: signs, store and place names, prices, what people say, movies, book pages and arcade screens.

It is all in `js/spanish.js`. The rest of the game keeps writing English, and the text is swapped as it reaches the page, so a new button or message needs one line in `WORDS`, or in `SHAPES` if it has a name or a number in it. Until it has one it shows in English. In a browser's console, `LANG.missed` lists what came up without a translation.

## What's new

"What's new" on the opening screen and in the menu lists the recent changes, newest first, with a button to go and see most of them. A dot stays on it, and on the map button, until somebody has opened the list since the last entry was added; the entries they haven't seen are marked New.

The list is `NEWS` in `js/news.js`, and it doesn't fill itself: a change people would notice needs an entry at the top of its day, in English and Spanish.

## Corrections

Stop in front of a store, or in one, and a small button asks "Remember something else?". A store whose spot is a guess asks "Was this here?" and a closed shutter asks "What was here?". The map offers the same for any store you pick, and the menu has a button for anything else, wherever you are standing. Nothing in the mall changes by itself.

Answers are kept in Redis, with the name the player gave and no address. Each browser has one answer per storefront, so sending again replaces it. Previews keep theirs apart from the live site.

To read them, set `NOTES_KEY` (12 characters or more) in the Vercel project's environment variables, redeploy, and open `/notes.html`. Without it answers are still collected, but nobody can read them. On your own computer: `NOTES_KEY=something-long npm run dev`.

## Counting visits

Vercel Web Analytics counts how many people open the mall, and from what country, kind of device and linking site. See it under Analytics in the Vercel project. It uses no cookies. A page that refreshed itself for a new version carries on with the same visit. Ad blockers can hide some visits, and nothing is counted on your own computer.

What people do is under Events on the same page:

- **Front door**: before anybody walks in. The mall got ready (and how fast), did not load (and why), or somebody left: while it was loading, after it failed, or with the mall ready. Switching to another tab counts as leaving, even if they come back and walk in.
- **Walked in**: with everyone, alone or in a private mall.
- **Stayed**: sent as a visit reaches 1, 2, 5, 10, 15, 20, 30, 45, 60, 90 and 120 minutes, so each number is how many visits lasted at least that long. Only time with the mall on screen counts, and it stops after 5 minutes without a touch, unless you are sitting down.
- **Went to**: a store, court, movie screen or lot where somebody spent 5 seconds or more in a row.
- **Did**: a button somebody pressed, and where.

Each place and each thing counts once a visit, and a visit sends 120 at most. Names, private mall links and anything typed are never sent: a button with a player's name on it goes without it. **A new button that shows a name needs a line in `COUNT.who` in `js/count.js`.**

## The doors

Every entrance has two rows of doors, one behind the other, with a space between them that you walk through; they were there to keep the cool air in. The department stores' own outside doors have it too. The doors swing open when somebody walks up and close behind them. That every entrance had this is remembered; how deep the space was, how many doors stood side by side and what the walls looked like are guesses. How deep is `LOCK.deep` in `js/doors.js`; how many doors, and how wide, is worked out under `DOORS` in `js/plan.js`.

## In the stores

Walk into any open store and the button at the bottom offers something that fits what it sold.

- Clothes, hats, glasses, jewelry, bags, shoes and haircuts: try them on in front of a mirror and wear them out. Everyone else in the mall sees them on you. Take them off again under "Change your look" in the menu.
- Food: order at the counter, then tap it (or press F) to eat it, walking or sitting down.
- Close up: perfume, candles, records, ringtones, music boxes, books, snow globes, watches, engraving, nails, trading cards, painting, portraits, an eye test.
- Ooh La La, the Mexican candy store: eight kinds of candy to eat, a bag to fill from the bins with chile on top, a mazapán to unwrap without breaking it, and a piñata.
- Share it: with food in your hand, the second button (T on a keyboard) offers a bite to whoever is in front of you. Another player sees it held out and takes the bite with their own button; clerks, shoppers, the regulars, the couple and a quince court answer for themselves. Each bite comes off your food. It is all in `js/share.js` (what they say in `YUM`).
- To play: three small arcade games at Tilt and on the demo stands, an RC car, hoops, a wind-up dog, puppies, bubbles. The department stores have beds, treadmills, a refrigerator, a riding mower and a drill to try.

What a store offers is one line in the `FUN` table in `js/try.js` (`DFUN` for a department). All of it is made up: the records, games, books, cards, scents and menus are original.

## Ear piercing

Claire's has a piercing chair at the front, under the "Free ear piercing" sign. Sit down, pick gold, silver or one of twelve birthstones, for both ears or one. The attendant marks a dot, goes to the cart for the piercing gun, and does one ear and then the other. You can change your mind until the first click, and stop after one. The studs stay in when you try on other things, and show whenever you have no other earrings on; take them out under "Change your look". Everyone else sees them, and sees the attendant at work.

It is all in `js/pierce.js` (the studs in `STUDS`, where the chair and the cart stand in `CHAIRAT` and `CARTAT`, what the attendant does, step by step, in `piercing`). Where the chair stood and how everything looked are guesses.

## The main entrance

The front with the horse follows a photo taken from the parking lot in March 2018 (the first picture in [this post](https://southernretail.blogspot.com/2018/05/sunland-park-mall-el-paso-texas.html)): one broad tiled wall with an opening that steps back twice, glass block down its left side, a long canopy over the doors, two cypresses, and red paving across the drive. The right end of the front is outside the picture, the measurements are estimates from its perspective, and nothing found shows the entrance in 2003, so those are guesses, as is water still running behind the horse. The real doorway looks wider than the hall is here, so the outer two bays are glass that doesn't open. The sizes are in `MF` in `js/front.js`.

## Photo booths

Two photo booths stand on the upper level under the Food court sign, right in front of the railing round the opening between Dillard's court and the food court. One takes color pictures and one black and white. Get in, change your pose before each flash, and keep the strip of four. A friend can squeeze in beside you and is in the pictures too. They never close. The spot is remembered; how many there were and how they looked are guesses.

It is all in `js/booths.js` (where they stand in `BOOTH`, the poses in `BPOSE`).

## A quince

Moda Allettante has six quince dresses, tiaras, and a choice of who walks with you: the chambelán de honor, or two or four couples of chambelanes and damas as well. The tuxes take their vests and ties, and the damas their gowns, from the color of the dress. The court waits outside the store and then follows wherever you go inside the mall: in pairs through the halls, one behind the other on an escalator, beside the door of a small store, around you when you sit down. Outdoors, in a car or on the train you go alone, and they join you when you are back. Take the dress off under "Change your look" and they wave goodbye.

You see yourself from behind; the button under the hand (V on a keyboard) switches to your own eyes. Everybody else sees the whole group. A friend in a tuxedo who walks with you takes the place of the chambelán de honor. At most 36 people of all courts are drawn at once, 18 on a phone, the nearest first.

It is all in `js/quince.js` (who they are in `HOMBRES` and `DAMAS`, how many in `COURTS`, where each one walks in `courtPlace`). The dress itself is `gownModel` in `js/gear.js`.

## After hours

The stores shut at 11 PM and open at 7 AM, which is eight real minutes.

- **Floor polishers.** Ten ride-on machines roll out at about 11:18 PM. The day has dulled the marble; wherever one goes it shines again. Everyone in the same mall sees the same floor, the map shows what is done, and the line under the clock shows how much of the hall is left. One person can do about a sixth of the mall in a night. The shine wears off by noon.
- **Mall walkers.** Eight regulars come in by the food court at about 4:45 AM, do three laps of the upper west wing and leave at about 8:45. Walk up to them to fall in, steer to change places, hold back to drop out. They talk, they notice what you wear, and they high five after every lap.
- **The couple in matching shirts.** His says "If lost, return to her", hers says "I'm her". They come in at 6 AM and walk laps together until noon, when they lose each other: she waits by a bench on the upper level and he drifts from store to store on both floors. Ask her where he went, find him and walk him back, or take her along to look for him. Everyone in the same mall sees the same two people, whoever finds him. If nobody helps them, they find each other at closing time, 11 PM.
- **Walk with.** Pick somebody who is here, or one of the eight regulars, and the two of you walk by yourselves: to the far end of the mall, up or down an escalator, and back on the other floor, for as long as you like. The menu has everybody's picture, live players first; next to somebody there is a button for it too (T on a keyboard). A live player is asked and has 25 seconds to say yes. Whoever says yes leads the way. You see yourselves from a few steps behind, and you can look around. Steer and you take over, and whoever is with you comes along, into stores too. Others can join a walk that is already going. It works at any hour.
- **Waving.** Shoppers near you turn round, wave back and say something. It works at any hour.
- **Dancing.** The button with the dancer (G on a keyboard) starts and stops it, anywhere you can walk; on the mariachi's dance floor a Dance button comes up too. You see yourself from a few steps away and can walk, look around, wave, sip and toast while you dance, with whatever you hold still in your hand. Everybody else sees it. You keep the mariachi's beat where you hear them. The moves are `MOVES` in `js/dance.js`.

The machines are in `js/polish.js` (parking places in `POLHOMES`), the walkers in `js/walkers.js` (who they are in `WALKERS`, what they say in `TALK`, the way they go in `LAP`). The couple is in `js/pair.js` (their hours in `PAIR`, their shirts in `DUO`, where he wanders off to in `HAUNTS`). Walking with somebody is in `js/stroll.js` (what they say in `CHATTER`, and about each store in `PASSING`; `findWay` finds the way).

## Car horns

Any parked car can be driven, and every one has a horn: hold the button with the horn, or H on a keyboard. A car, an SUV and a truck sound different. Everyone else in the lots hears it, quieter the farther away they are, and next to nothing of it gets inside. People nearby wave, a passing car may answer, and the traffic honks at whoever stands or parks in its way for more than a few seconds. It is all in `js/honk.js` (the notes in `HONK.tones`).

## The carnival

A traveling carnival stands in the far half of the food court lot, from 3 PM to 11 PM mall time. You can ride the carousel, the Sizzler, the Dragon coaster, the Pharaoh ship, the Zipper and the Ferris wheel, go down the fun slide, throw darts at balloons for a cowboy hat, and buy a corn dog, cotton candy or a lemonade. Stand by a ride and press the button to get in line; you get on when it stops, and can get off whenever you like, which puts you back at the ride's entrance.

What is known: Moore's Greater Shows set up in the mall's lot in May 2017 with a carousel, slides, a roller coaster and the Sizzler, and Frazier Shows came in October 2019. The other rides are ones Frazier Shows brought to Cohen Stadium in 2017. Nothing was found from around 2003, so which rides came then, and which side of the mall they stood on, are guesses. To move the hours, change `FAIR.hours` in `js/carnival.js`.

Where every ride is comes straight from the clock, like the balloons, so everybody sees the same turn of the wheel, and a rider travels to the others as one number: the ride and the seat.

## Hot air balloons

Three balloons take turns on one landing spot in the food court lot. Stand on the green mat and the next one takes you along, with whoever else is on it; walk around the basket on the way, and press "Get off here" at any time to be back on the ground, at the nearest open spot outside. While you wait on the pad, a message says when the next one comes. From up there you see the roof, and through its skylights the halls below, lit after dark. None of this was at the mall in 2003: it is there so people can see the whole place and the land around it.

Where each balloon is comes straight from the clock, like the hour, so everybody sees the same three. The route is `BWAY` in `js/balloon.js`, the landing spot `PAD`, how many and how far apart `BAL`. They fly while the stores are open. After dark, strings of bulbs over the landing spot, lights round the mat and the sign come on, and go off when the stores close (`padLights`, `padGlow`).

## The mariachi

Seven musicians play on a low platform in the food court from 8 in the evening until 4 at night, mall time, and fade out over the last half hour. You hear them all through the halls, softer and duller with distance, less inside the stores, and not at all in the movies or in Toys R Us. Everybody hears the same song at the same moment. They stop for the New Year's countdown. In front of them is a small wooden dance floor, where three couples dance while the band plays and clap between songs; they make room when you walk in among them. Three food court tables were moved for it (`MAR.moved`). The band, the dancers, their looks and the spot are made up.

They play "Cielito Lindo" (Quirino Mendoza y Cortés, 1882), "De Colores", "La Cucaracha" and "El Paso del Tren", a son written for the mall. The middle part of "La Cucaracha" is new too. No recordings were used: `sounds/mariachi.py` works out every instrument and writes the four `sounds/mariachi-*.mp3`. After changing the music, copy each song's length into `MARSONGS` in `js/mariachi.js`. The hours, the volume and the spot are in `MAR` in the same file.

## The rock band by FYE

Dust Advisory, an alternative rock band of four, plays on a stage in front of FYE on the lower level from 4 in the afternoon until 2 at night, mall time, all year. In front of them is a checkered dance floor with a crowd that jumps, and whoever dances there jumps along (`ROCKMOVES` in `js/rock.js`). The stage and the gear stay up all day. Everybody hears the same song at the same moment, and it fades with distance. They stop for the New Year's countdown. The band, its name and the spot are made up.

"Transmountain", "Scenic Drive" and "Dust Advisory" are written for this mall. No recordings were used: `sounds/rock.py` works out every instrument and writes the three `sounds/rock-*.mp3`. After changing the music, copy each song's length into `ROCK.songs` in `js/rock.js`, where the beats that are loud are listed too. The hours, the volume and the spot are in `ROCK`.

## New Year's Eve
From December 28 through January 1, El Paso time, the mall is dressed for New Year's Eve 2003: foil garlands, hanging stars, banners, balloon arches at the three mall doors, party hats on some of the shoppers, a mirror ball and a "2004" sign in Center court and in the food court, and a net of balloons in Center court. The rest of the year none of it is built. How the mall really decorated is not known, so all of it is made up.

- Midnight: the mall's own midnight, so there is one every 24 minutes. During these days the mall's clock runs half a day ahead (`partyDays` in `js/day.js`, `partyShift` in `api/_mall.js`: keep the two the same), which puts one of its midnights exactly on the real one in El Paso. The ball comes down during the last minute, the last ten seconds are counted on the screen, then the sign lights, the balloons fall, confetti flies, there are fireworks over the lots and "Auld Lang Syne" plays once (`stepAuld`). It follows the clock, so whoever comes in while it plays hears it from where it is. Shoppers stay until then even though the stores close at 11.
- Far from it: from half a mall hour before the ball starts down (10:30 PM) until midnight, anyone well away from both balls, or outside, gets a "Go to the ball drop" button that takes them to the ball in the food court (`BALLCALL` in `js/nye.js`). It stays away during movies and rides.
- Waiters with trays walk in from the nearest entrance around 8 PM on the mall's clock and stand all over the mall until around 4 AM, when they walk back out by the mall's own three entrances, because the department stores are shut by then (`inAt` and `offAt` in `js/nye.js`). Only in those hours do shoppers carry glasses. The two buttons take champagne or sparkling juice. Drink it in five sips.
- Clink: with a glass in your hand, the second button (T) clinks with a waiter, with a shopper who has a glass, or with another player who has one. Between players it works like a high five: both hold their glass out.
- The party by Sears: on the lower level a DJ plays under a balloon arch in front of the empty store next to Sylvia's, with a floor that lights up, a mirror ball and a dozen people dancing (`js/party.js`). It keeps the same hours as the waiters and the mariachi. Everybody hears the same beat, and it stops for the countdown. Where several bands can be heard, the nearest one covers the rest (`BANDS` in `js/mariachi.js`). Both songs, a cumbia and a club song, are written for this mall and made by `sounds/party.py`; copy their lengths into `DJ.songs` after changing them.
- To see it at any time: `NYE.set = true` in the browser's console, and `DAY.set = 23.8` for the last seconds before midnight.

## Day and night

One real minute is one hour in the mall, so a whole day takes 24 minutes. The hour comes straight from the time of day, so everybody sees the same sky without the server being involved. The date is late August: sunrise about 6:40, sunset about 7:30, a full moon. Stores close at 11 PM and open at 7 AM; the halls, the food court tables and the movies stay open. Change the hours with `OPENS` and `SHUTS` at the top of `js/day.js`. To look at a certain hour, type `DAY.set = 21.5` in the browser's console, and `DAY.set = null` to go back.

## Updates

Every push to `main` goes live on Vercel by itself. Open pages ask `/api/version` every 20 seconds which commit is live. When it changes, they refresh at a quiet moment (not while driving, riding, typing or reading the menu, and never later than three minutes, or half an hour while the short film plays) and put the player back in the same spot.

## Controls

- Phone: left thumb walks (push past the edge of the circle to run), right thumb looks around, tap the button to use what's in front of you, the arrow jumps.
- Computer: W A S D to walk, drag or click to look, Space to jump, E for the button, F to take a bite, R to correct a store, Escape to stop, Shift to hurry, M for the map, Q to wave, G to dance, V to switch the view in a quince dress.

Jump with a railing right in front of you and you go over it, down to the lower level. Where you come down is picked before you leave the ground, so there is always room to stand. It is all in `js/jump.js`.

## Files

- `index.html`: page, styles and menu
- `share.jpg`, `apple-touch-icon.png`, `favicon.ico`: the picture people see when a link to the mall is shared (the main entrance at dusk, taken in the game), and the mall's ring of tiles as the icon on a phone's home screen and in a browser tab. The tags are at the top of `index.html`; if the site moves, change the picture's address there
- `js/plan.js`: floor plan, stores, doors and parking lots
- `js/gfx.js`: textures, lighting and drawing helpers
- `js/world.js`, `js/food.js`, `js/corner.js`, `js/court.js`, `js/hall.js`, `js/arcade.js`, `js/depts.js`: the inside of the mall
- `js/roof.js`: what hangs in the skylights: glazing bars, lattice, spotlights and the hubs of the tents
- `js/goods.js`, `js/shops.js`, `js/fit.js`, `js/feature.js`: what every store sells, how it is laid out, and the loader that builds a store when you get near it. The stock, signs and prices are made up
- `js/pods.js`: the glass shops hanging over the two big courts, Mr. Hats among them
- `js/movies.js`: the six movies at the AMC, drawn as they play. Stories, characters, titles and posters are original, except Screen 1, which has a real short film (`js/short.js`)
- `js/cine.js`: the theater. You pass the box office, the ticket taker and the snack bar before Screens 1 and 2 at the back of the lobby, then a hall leads to 3 through 6 and the restrooms. Also the six auditoriums, their seats, the light from the screen and each movie's score. Nobody has a plan of it, so the layout is a guess at a six-screen house of that age; its sizes are `AMCD` and `AMCIN` in `js/plan.js`, `SNACK` and `TAKER` here
- `posters/the-sidewalk-artist.jpg`: the film's own poster, photographed by Jon Birondo, for the cases in the theater and outside it. It belongs to the filmmakers and is used as a friend of theirs
- `js/short.js`: The Sidewalk Artist (2023), the film on Screen 1, by David Velez and Brandon Rivera. It belongs to them and nothing of it is kept here: it plays in their own Vimeo player laid over the screen, which is the whole wall there. It is one showing around the clock: the mall's shared time decides which moment is on, so everybody in the room sees the same one, and from the end it loops back to 0:37 of the video, where the film begins. The player lies behind the game's canvas and shows through a hole the size of the screen; nobody can pause it or skip, and it comes to the front only while a seated visitor has to tap it for sound. A few seconds behind the clock is let be, since every jump makes the player load anew. The film is asked for at the lowest quality Vimeo has, so that it loads quickly. Coming back to the page after leaving it takes the film to the moment that is on. A lit sign by the door counts down to the next showing by the same clock. It asks for sound; a browser that refuses, as an iPhone may, plays it silent until you tap the speaker on the picture
- `js/wells.js`: the coin funnels where a coin spirals down to the middle. Everyone in the mall sees the same coins
- `sounds/coin-bag.mp3`: what a coin lands on in those funnels. Cut from [bag of coins](https://freesound.org/people/abramovichalex/sounds/439221/) by abramovichalex on Freesound, public domain (CC0)
- `js/cash.js`: the cash machines, which blow up like in a cartoon and pour money all over the floor. Everyone in the mall sees it happen
- `js/massage.js`: the massage chairs in front of The Greenery and along the mirror wall: sit down, put in a dollar
- `js/mirror.js`: the mirror wall under the escalator in the corner court
- `js/doors.js`: the two rows of doors at every entrance, and how they open
- `js/sears.js`: the outside of Sears (the glass corners, the long walls, the sign) and the tall rooms its glass makes inside
- `js/front.js`, `js/site.js`, `js/around.js`: entrances, parking lots and the view beyond
- `js/lots.js`: the loop road (`RING`), the drive round the building (`INNER`), what joins them (`SPOKES`), the way in from Sunland Park Drive (`ENTRY`), stalls, crossings and curbs. The lots themselves are `LOTS` in `js/plan.js`; crossings place themselves in front of each set of doors
- `js/beyond.js`: the land round the mall closer up: the neighbours' lots (`PADS`), roofs and trees, the apartments, desert plants, dry washes, the corner with the traffic signals, warehouses, the freight train along Doniphan Drive (`HAUL`; type `HAUL.set = 110` in the console to see it standing on the line) and Juárez by day. It draws its own chance, so changing it moves nothing else
- `js/across.js`: Mesa Hills Drive up close, with traffic that stops for people, and the Toys R Us building and lot across it
- `js/toysign.js`: the Toys R Us letters and giraffe, drawn by hand for this mall
- `js/toystore.js`: the inside of Toys R Us. Every toy, box and game is made up
- `js/day.js`: the clock, the sun and moon, and how everything is lit through the day
- `js/night.js`: lit signs, lot lamps, headlights and the city lights
- `js/mariachi.js`: the mariachi: the platform, the dance floor and its couples, the musicians and their instruments, and how far the music carries
- `js/party.js`: the New Year's party by Sears: the DJ, the lit floor, the crowd and their songs
- `js/rock.js`: the rock band by FYE: the stage, their gear, the four of them, the crowd and how it moves
- `js/dance.js`: dancing, your own and other players'
- `js/nye.js`: New Year's Eve: the decorations, the ball, midnight, the waiters and their glasses
- `js/carnival.js`: the carnival in the food court lot: rides, stalls, darts, lights and the people there
- `js/balloon.js`: the hot air balloons over the food court lot, and riding along
- `js/rooftop.js`: the roof as seen from the air, with clear skylights to look down through
- `js/close.js`: closing time. Gates, shoppers and staff going home, the lots emptying out
- `js/life.js`, `js/train.js`, `js/drive.js`, `js/extras.js`: shoppers, sound, train, cars, rides and fountains
- `js/honk.js`: car horns, yours, other players' and the traffic's
- `js/news.js`: the What's new list and what is in it
- `js/fresh.js`: refreshes open pages when a new version is live
- `js/avatar.js`: the players' figures, and the mirror where you choose yours and try things on
- `js/gear.js`: everything that can be worn: 32 tops, hats, glasses, jewelry, bags and shoes
- `js/hold.js`: food and whatever else is in your hand
- `js/try.js`: what every store offers, the panel it happens in, and the racks
- `js/closeup.js`, `js/counter.js`: things looked at closely, and things done at a counter
- `js/arcadia.js`: the three arcade games
- `js/play.js`: the RC car, hoops, toy dog, puppies, bubbles and what the department stores leave plugged in
- `js/dulce.js`: Ooh La La, the Mexican candy store: its candy, how it is laid out, and what you can do there
- `js/tunes.js`: the records, ringtones and music boxes
- `js/booths.js`: the photo booths by the food court, and the strips they print
- `js/pierce.js`: ear piercing at Claire's: the chair, the attendant and the gun
- `js/polish.js`: the floor machines, riding along on one, and the shine they leave
- `js/walkers.js`: the morning walkers, waving, small talk and high fives
- `js/stroll.js`: walking across the mall with somebody
- `js/pair.js`: the couple in matching shirts, who lose each other at noon
- `js/quince.js`: the quince dress's court of chambelanes and damas
- `js/recall.js`: "Remember something else?", the button and the form
- `notes.html`: the private list of what people sent
- `js/live.js`: other players, name tags, waving and invite links
- `api/`: the live server, and `api/notes.js` for corrections
- `js/main.js`: camera, controls, map and menu. Everyone starts outside the food court doors (`START`)

## Accuracy

The layout comes from a 2018 mall directory, older store listings, photos, a 1988 newspaper article and memory. The block across Mesa Hills Drive (Toys R Us, its lot and the crossing) is traced from the City of El Paso's 2003 aerial imagery, with ground heights from the USGS. Some stores and details are guesses, and the menu's notes say which.

Not affiliated with the mall or any store.
