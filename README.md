# Hartley Barbers

**Live site: https://paul87ham.github.io/barbershop/**

A front-end barbershop site for Hartley Barbers, 14 Bree Street, Cape Town, built with React, GSAP + ScrollTrigger and Three.js.
All data is mock data; prices are in South African rand (ZAR). Bookings are simulated and nothing is sent anywhere.

It shares its design system with the sister site, [Hartley Coffee House](https://github.com/Paul87HAM/coffeeshop).

## Run

Double-click `start.cmd` (uses the bundled Node in `.node\` if Node isn't installed), or:

```
npm install
npm run dev -- --port 5176
npm run build
```

## What's in it

- Hero: "Your Style. Your Signature." with an interactive 3D barber chair. It tilts toward the cursor, a warm lamp light follows the cursor, you can drag to turn it and click to spin it. Touch screens get a slow automatic sway; without WebGL an SVG drawing is shown.
- Services with description, price, duration and a booking button: Classic Haircut, Skin Fade, Low Fade, Mid Fade, High Fade, Beard Trim, Haircut & Beard, Premium Grooming Package.
- Booking: service → barber → date → time → your details (validated) → confirmation. The service step has a "Something else" option with a text box for anything not on the list; its price is quoted in store. Mock availability per barber and day (closed Sunday, Saturday 08:00–16:00, other days 08:00–19:00).
- The Barbershop, Craftsmanship, The Barbers, The Grooming Experience, Testimonials.
- The 3D chair is hidden over the services and booking sections so it never covers a button. `prefers-reduced-motion` is respected.

## Structure

```
src/
  components/   Nav, Footer, Stage3D, Loader, Curtain, SplitText, …
  hooks/        useScrollStory (scroll engine), useMagnetic, useMedia
  three/        BaseScene (renderer, lights, pointer tilt, drag) + ChairScene
  pages/        barbershop/*
  data/         barbershop.js, credits.js
  lib/          navigation, stage (shared 3D pose), format
```

## Photo credits

All photographs are from Wikimedia Commons under free licences, resized for the web. Credits are also listed in the site footer.

| File | Title | Author | Licence |
| ---- | ----- | ------ | ------- |
| barber-interior.jpg | [Black Diamond Historical Museum, barbershop](https://commons.wikimedia.org/wiki/File:Black_Diamond_Historical_Museum_-_barbershop_01.jpg) | Joe Mabel | CC BY-SA 4.0 |
| barber-chair.jpg | [MOHAI, J. N. Hooper's Barber Shop](https://commons.wikimedia.org/wiki/File:MOHAI_-_J._N._Hooper%27s_Barber_Shop_-_A.jpg) | Joe Mabel | CC BY-SA 3.0 |
| barber-scissors.jpg | [Damascus steel hair-cutting shears](https://commons.wikimedia.org/wiki/File:Detail_of_Damascus_steel_hair-cutting_shears_from_Japanese_company_Mizutani.jpg) | Pittigrilli | CC BY-SA 4.0 |
| barber-razor.jpg | [Wacker Jungmeister razor with brush and bowl](https://commons.wikimedia.org/wiki/File:Wacker_Jungmeister_Rasiermesser_mit_Pinsel_und_Schale.jpg) | Frank Schulenburg | CC BY-SA 3.0 |
| barber-shave.jpg | [Afeitado tradicional](https://commons.wikimedia.org/wiki/File:Afeitado_tradicional.JPG) | CoffeeAddict | CC BY 3.0 |
| barber-beard.jpg | [Barbershop Ritual 07, Beard Trimming](https://commons.wikimedia.org/wiki/File:Barbershop_Ritual_07_Beard_Trimming.jpg) | Alvinategyeka | CC0 |
| barber-cut.jpg | [BarberShop](https://commons.wikimedia.org/wiki/File:BarberShop.jpg) | Gilangpnp | CC BY-SA 4.0 |
| barber-pomade.jpg | [Tin can pomade](https://commons.wikimedia.org/wiki/File:TinCan_ProductClosed.JPG) | Copperdot | CC BY-SA 4.0 |

The 3D chair is modelled in code; no 3D assets are downloaded.
