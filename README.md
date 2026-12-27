# Sunland Park Mall, 2003

A walkable 3D version of Sunland Park Mall in El Paso, Texas, laid out the way it was around 2003. Stroll both levels, ride the escalators and the food court train, go in the stores, or take a car around the parking lots.

## Run it

It is a plain web page with no build step. Serve the folder and open it:

    python3 -m http.server 8000

Then go to http://localhost:8000. The page loads three.js r160 from jsDelivr, so it needs an internet connection.

## Controls

- Phone: left thumb walks, right thumb looks around.
- Computer: W A S D to walk, drag or click to look, Shift to hurry, M for the map.

## Files

- `index.html`: page, styles and menu
- `js/plan.js`: floor plan, stores, doors and parking lots
- `js/gfx.js`: textures, lighting and drawing helpers
- `js/world.js`, `js/food.js`, `js/corner.js`, `js/court.js`, `js/hall.js`, `js/arcade.js`, `js/depts.js`: the inside of the mall
- `js/front.js`, `js/site.js`, `js/around.js`: entrances, parking lots and the view beyond
- `js/life.js`, `js/train.js`, `js/drive.js`, `js/extras.js`: shoppers, sound, train, cars, rides and fountains
- `js/main.js`: camera, controls, map and menu

## Accuracy

The layout comes from a 2018 mall directory, older store listings, photos, a 1988 newspaper article and memory. Some stores and details are guesses, and the menu's notes say which.

Not affiliated with the mall or any store.
