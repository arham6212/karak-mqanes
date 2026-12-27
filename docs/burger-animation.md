# Karak Mqanes · Beef Burger

Run `npm run dev`, open `/#burgers` and click **Beef Burger**. The same card appears in the homepage favourites. The showcase follows the Ember & Bun brief in the cinematic-scroll-websites skill, with custom food, branding, packaging and controls.

## Demo

- Play, pause, replay or drag the timeline. Scrolling and vertical drags move in either direction. Arrow keys step half a second. **Home** and **End** jump to the beginning and end. **Escape** closes the viewer.
- Once the box has closed, scroll down, swipe up, press **Page Down** or select **Scroll for details**. The **Details** shortcut also opens the product sheet during playback.
- Pick a quantity and choose **Add to basket**. The bag icon opens the basket. Changes persist on this browser when local storage is available. Only the Beef Burger is enabled for this prototype. The existing telephone and Talabat links remain separate ordering channels. Neither receives the basket automatically.
- With reduced motion enabled, the showcase opens paused on the labelled layers. The product sheet and quantity controls remain available.

## Art direction

The 16-second scene uses a reversible clock. Curved WebGL meshes carry the food textures. Canvas layers behind and in front of the burger render the stage, tray, lid and printed logos. Browsers without WebGL use simpler canvas lighting.

| Time | Action |
| --- | --- |
| 0–3 s | The bottom bun, beef with cheddar, tomatoes and lettuce land in sequence. |
| 3–7 s | A branded squeeze bottle dispenses house sauce. The top bun follows. |
| 7–12 s | The burger separates into labelled layers and closes. |
| 12–16 s | The tray slides under the burger. It settles inside, then the branded lid closes. |

The price, preparation time, description, menu thumbnail and logos come from the project. The food images, garnish scatter, layer labels and yellow paperboard box are concepts for the pitch. The brand colours were informed by the [breakfast box](../public/menu/breakfast-box.webp). Confirm packaging and ingredients with the restaurant before using the artwork as a product representation.

## Verification

Run `node --test tests/burger-motion.test.mjs` with Node 24. The tests sample the motion at 120 Hz across six desktop, tablet and phone layouts. Run `npm run build` for the production bundle.

## Artwork and generation prompts

The built-in image generation tool produced the following three WebP assets. The [bottle](../public/burger-story/squeeze-bottle.webp), [onion](../public/burger-story/onion-ring.webp) and [pickle](../public/burger-story/pickle.webp) reuse supplied cutouts. The [black](../public/brand/logos/logo-new-black.png) and [white](../public/brand/logos/logo-new-white.png) marks are applied in the renderer.

### [Ingredient texture](../public/burger-story/ingredients.webp)

Create a single VERTICAL portrait 2:3 cutout ingredient sheet with a transparent background for a documentary photograph of a real hamburger. Exactly SIX horizontal, separate rows, no other elements, the pieces do not touch. Professionally shot by a restaurant food photographer using a large diffuse window on the left and a white bounce; soft, low-contrast light, accurate texture, realistic handcrafted irregular edges. NO hot spots, no shiny or lacquered surfaces, no white reflections, absolutely no artificial gloss, no plastic or cartoon shapes, no CGI. Unretouched honest ingredients with slight imperfections. All six pieces from the SAME burger at the SAME size and shot from the exact same angle, camera almost horizontal at a shallow 5 degrees elevation, long 100 mm lens, everything sharp. Each piece is wide, centered, approximately 86% of image width, a realistic air gap above and below each piece. Each ingredient shown lying flat as on a burger.
Row 1: the top half alone of a pale golden brown hand-baked sesame burger roll with a soft matte thin crust lightly dusted with flour, tiny wrinkles, scattered real white sesame seeds and a slightly darker lightly toasted top. Fluffy, flat cut bottom and natural rounded dome. NO egg wash, no glaze.
Row 2: a shallow, WIDE, thin layer of muted light peach-colored house burger sauce spread horizontally to the width of the bun, naturally ruffled irregular edges, paprika specks. Sauce alone, like the layer under the bun.
Row 3: a thin, wide layer of fresh green leaf lettuce with crinkled edges, natural darker green veins, crisp and irregular.
Row 4: two flat thin tomato rounds slightly overlapping horizontally to together match bun width. Natural red, seen nearly edge on.
Row 5: one delicious thin smashed beef patty with deep brown dry seared edges, multiple craggy natural crevices and fine crisp texture. A single SOFT MATTE THIN SQUARE slice of mild golden cheddar gently draping over the patty at one corner, sharp folded corner. NO liquid cheese, no drips, no shiny glaze. Meat and cheese as one.
Row 6: bottom half of the same low round soft light golden bun, toasted cut face up, showing fluffy porous real bread crumb at the cut.
All six food pieces are isolated with transparent air in between, precisely aligned in a straight column, no background, no shadows, no plates, no scattered crumbs, no text anywhere. No duplicate pieces.

### [Two-piece box](../public/burger-story/box.webp)

Create a photorealistic studio product photograph, portrait 2:3 transparent PNG, for a VFX compositing plate. Exactly two separate parts of a single square premium takeaway burger packaging box, the TOP LID floating a long way directly above the empty lower tray. TWO horizontal rows, same width, matching sizes, huge totally transparent gap in the middle. Box designed to hold a gourmet burger. Matte, warm, rich sunflower yellow printed offset on heavyweight fine textured paperboard with subtle realistic paper fibres, precision folded diagonal corner seams, tiny thumb cutout at front bottom center of lid. Unadorned brand-new packaging. Very clean solid YELLOW surfaces, NO printing, no design or patterns, NO WORDS OR LOGOS (applied later), no food. Soft, diffuse window light from upper left, slightly darker kraft paper edges, understated natural shadows only within the box. Looks like an expensive real life packaging design photograph. No external shadows, no table, no background.
FRONT ELEVATION, straight towards the front wall flush, no visible side walls, long telephoto lens from about 12 degrees ABOVE, front face is a straight rectangle parallel with bottom edge of photograph. Both box halves must be completely visible with clear margin, each at 89% image width. Both in the same orientation, positioned exactly one above the other, aligned vertically, and realistic identical perspective. No tilt.
TOP HALF OF IMAGE: The removable upper cover of the box alone, facing down and ready to be lowered onto the base. Show the flat sunny yellow square top viewed from slightly above, and a wide absolutely BLANK flat yellow front panel of the lid about 40% as tall as it is wide, extending DOWN from top to cover most of the burger when the box closes. Rectangular and straight, sides vertical, no protruding flaps. It is an inverted tray with the opening on the bottom, so the interior is not visible.
BOTTOM HALF OF IMAGE: its matching EMPTY open lower square tray alone, facing up waiting for a burger. A medium depth paperboard box base with low straight front wall about 22% as high as it is wide, same yellow, warm natural unbleached kraft cardboard inside completely empty. Show inside of the base slightly. This is a two-piece lift-off lid box, NOT a hinged clamshell box. Exactly these two separated objects only, no extras.

### [Empty stage](../public/burger-story/stage.webp)

One immaculate empty studio background plate for cinematic premium food advertising, ultra widescreen 16:9 landscape. Match the color grade, lighting and camera of this reference. REMOVE THE BURGER AND SAUCE AND ALL FOOD COMPLETELY. Show ONLY empty space and empty surface. Front-on shot from a slightly elevated viewpoint of a clean, very dark charcoal-black, finely textured matte slate counter occupying ONLY the lower 22 percent of frame with a softly blurred horizon. Provide a natural soft golden amber oval pool of grazing light in the middle of the counter near the bottom of the frame, a subtle reflection from the dark stone. Behind it, moody near-black espresso studio backdrop with low-key glowing warm amber backlight bloom at upper center-right softly fading to true black on the left, illuminated atmospheric smoky haze in the back, a few thin real wisps of steam backlit in the mid distance, cinematic photographic depth of field. Silky, restrained, exquisitely natural. Very dark all around the outer edges. No props, no food, no flour or fire, no logos, no corner, no words. One single empty photoreal background for compositing.
