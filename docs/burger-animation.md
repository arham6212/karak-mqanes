# Karak Mqanes · Beef Burger

Run `npm run dev`, open `/#burgers` and click **Beef Burger**. The same card appears in the homepage favourites. Visitors can play, pause, replay, drag up and down, scroll, use the seek bar or step by half a second with the arrow keys. **Home** and **End** seek to the limits. **Escape** closes the viewer. With reduced motion enabled, the presentation opens paused on the ingredient labels.

## Art direction

The starting point was the Ember & Bun brief in the cinematic-scroll-websites skill. Its reference clips were unavailable. This version uses a single 16-second timeline, three-dimensional relief meshes with photographic textures, a procedural cheese pour and a stage rendered on canvas. Devices without WebGL get a simpler canvas treatment. The burger stays on screen as the surroundings change.

| Time | Action |
| --- | --- |
| 0–3 s | The ingredients drop onto a toasted base and settle. |
| 3–7 s | The crown lifts, house sauce spreads and garnishes scatter. |
| 7–11 s | Four labels follow the separated layers, then the burger closes. |
| 11–14 s | Warm cheddar flows over the crown. |
| 14–16 s | The burger lands on the empty stone block. The button opens the burger menu. |

The price, preparation time, description, burger names, original card photo and wordmark come from the project. The photographed look, sauce effects, cheddar, garnish scatter, layer captions and line-up styling are creative choices for the pitch. The generated food imagery is illustrative. Confirm the recipe and product appearance with the restaurant before commercial publication.

## Verification

Run `node --test tests/burger-motion.test.mjs` with Node 24. The tests sample the timeline at 120 Hz across desktop, tablet and phone layouts. Run `npm run build` to verify the production bundle.

## Artwork and generation prompts

The built-in image generation tool produced three images. The project serves them as WebP. The [bottle](../public/burger-story/squeeze-bottle.webp), [onion](../public/burger-story/onion-ring.webp) and [pickle](../public/burger-story/pickle.webp) reuse supplied cutouts.

### [Ingredient texture](../public/burger-story/ingredients.webp)

Professional photorealistic food VFX asset sheet for a premium beef cheeseburger ad. One vertical 2:3 portrait transparent PNG, NO background, no table. Deconstruct a single amazing-looking cheeseburger into EXACTLY SIX independent horizontal bands of food, fully separated by generous, completely clear air gaps for cutting apart. Perfectly even front-on studio product shot, telephoto 100 mm, almost horizontal camera only 5 degrees above the table. Everything sharp from edge to edge with intricate realistic texture. Every single layer is photographed from exactly the same low viewpoint and at the SAME scale, width about 78% of frame width and horizontally centered. Keep all the edges well within the image and all six objects in perfect focus. Each piece has a natural, low, WIDE profile against transparent background.
From top to bottom MUST SHOW:
1. Single beautiful tall domed top half of a glazed glossy warm caramel-golden burger brioche bun with a generous natural scatter of real sesame seeds, detailed thin leathery crust, shiny highlights. Broad oval dome.
2. A thick dollop of creamy orange pepper-flecked burger sauce spread wide like it would be under the bun, irregular glossy dripping edges. Only sauce, no bread.
3. One broad ruffled layer of fresh curly crunchy green leaf lettuce, vivid natural curls, translucent fresh edges.
4. Two very thin slightly overlapping slices of juicy ruby red tomato lying flat almost edge on, as in a burger. No leaves.
5. One deliciously thick, beefy smashed patty with rough crispy lacy charred seared dark brown edges glistening with juices. Draped over this one beef patty, a square of molten gold American cheddar hugging the beef and dripping slightly down one corner and the front. The beef and cheese together as ONE piece. No bread.
6. Only the bottom half of the same golden brioche bun, buttery toasted flat cut side up. Thin height. No filling.
The pieces are NOT touching, with a full transparent gap between each component, no shadows on anything else. Moody cinematic real food styling. Rich, high contrast amber rim lighting on the upper right and a large warm softbox key from above left, deep warm shadows, photographed in studio for fine fast food advertising. No crumbs in air, no smoke, no other ingredients or disconnected bits, no labels, no text, no plate, no seeds in the air, no grids. Absolutely no extra food, no drawn outlines.

### [Empty stage](../public/burger-story/stage.webp)

One immaculate empty studio background plate for cinematic premium food advertising, ultra widescreen 16:9 landscape. Match the color grade, lighting and camera of this reference. REMOVE THE BURGER AND SAUCE AND ALL FOOD COMPLETELY. Show ONLY empty space and empty surface. Front-on shot from a slightly elevated viewpoint of a clean, very dark charcoal-black, finely textured matte slate counter occupying ONLY the lower 22 percent of frame with a softly blurred horizon. Provide a natural soft golden amber oval pool of grazing light in the middle of the counter near the bottom of the frame, a subtle reflection from the dark stone. Behind it, moody near-black espresso studio backdrop with low-key glowing warm amber backlight bloom at upper center-right softly fading to true black on the left, illuminated atmospheric smoky haze in the back, a few thin real wisps of steam backlit in the mid distance, cinematic photographic depth of field. Silky, restrained, exquisitely natural. Very dark all around the outer edges. No props, no food, no flour or fire, no logos, no corner, no words. One single empty photoreal background for compositing.

### [Five burgers and an empty plinth](../public/burger-story/range.webp)

Edit this commercial photograph to fix the missing spot in the back wall and the mark on the empty center plinth, maintaining the EXACT existing composition and five burgers. The background in and above the empty center-front block must be a continuous, smooth, rich dark espresso studio background, with NO black holes, silhouettes, or stains, and an absolutely clean EMPTY gently illuminated stone surface of the block in front. VERY IMPORTANT leave the center-front podium at 43% of width EMPTY. Keep all six dark basalt stone plinths at their original heights. Preserve exactly FIVE beautiful burgers in their original locations, succulent seared beef at left, fried chicken on its right, EMPTY BLACK stone podium next, then crispy chicken, then two beef burgers on the right. Enhance the realism and rich warm back light on their edges, glistening food, warm golden glossy toasted buns, neatly aligned. Preserve a very dark near black background and lots of dark negative empty space above for my graphics. Photorealistic high end premium burger ad, 16:9, NO text, no labels, no logos.

## Optional studio shoot brief

These are suggested directions for filming a future version with the restaurant's own products. The web presentation runs without video files.

1. **Assembly** — One continuous shot, 16:9, 1080p, silent, no cuts. Low front angle, dark espresso studio and slate counter, soft light from upper left and warm amber rim from upper right. Let the patty, tomato, lettuce and sesame bun land in sequence on a toasted base, with slight compression and crumbs on impact. Keep the left third dark and empty.
2. **House sauce and layers** — Continue seamlessly from the assembled burger. The top bun lifts beyond the frame. A red squeeze bottle pipes house sauce in a small arc, scattering pickle slices and onion rings. Withdraw the nozzle and pull back as the same ingredients separate vertically, leaving air between them. Hold with clear margins for labels. One continuous shot, 16:9, 1080p, silent, no text.
3. **Finish** — Start with the same separated layers. Drop the layers back together. Pour warm cheddar in a thin stream onto the bun and let it run into uneven rivulets. Pull back with the burger intact and place it on the empty front plinth among five other burgers. Hold on the complete range. One continuous shot, 16:9, 1080p, silent, no cuts or text.
