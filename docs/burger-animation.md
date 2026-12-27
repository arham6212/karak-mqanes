# Karak Mqanes · Beef Burger

Run `npm run dev`, open `/#burgers` and click **Beef Burger**. The same card appears in the homepage favourites. The showcase follows the Ember & Bun brief in the cinematic-scroll-websites skill, with custom food, branding, packaging and controls.

## Demo

- Play, pause, replay or drag the timeline. Scrolling and vertical drags move in either direction. Arrow keys step half a second. **Home** and **End** jump to the beginning and end. **Escape** closes the viewer.
- Choose **Layers** to pause at the six labelled ingredients. **Resume** continues from that point.
- Once the box has closed, scroll down, swipe up, press **Page Down** or select **Scroll for details**. The **Details** shortcut also opens the product sheet during playback.
- The scene reframes above the product sheet. Its ingredient photos use the same texture as the animation. On short screens the sheet prioritizes the product description and purchase controls. **Back to animation** or **Page Up** restores the full scene.
- Pick a quantity and choose **Add to basket**. The bag icon opens the basket. Changes persist on this browser when local storage is available. Only the Beef Burger is enabled for this prototype. The existing telephone and Talabat links remain separate ordering channels. Neither receives the basket automatically.
- With reduced motion enabled, the showcase opens paused on the labelled layers. The product sheet and quantity controls remain available.

## Art direction

The 16-second scene uses a reversible clock. Curved WebGL meshes carry the food textures. Canvas layers behind and in front of the burger render the stage, tray, lid and printed logos. Browsers without WebGL use simpler canvas lighting.

| Time | Action |
| --- | --- |
| 0–3.5 s | The bottom bun, seared patty, cheddar, tomatoes and lettuce land in sequence. The cheese bends at the edges after contact. |
| 3–7 s | A branded squeeze bottle dispenses house sauce. The top bun follows. |
| 7–12 s | The burger separates into labelled layers and closes. |
| 12–16 s | The tray slides under the burger. It settles inside, then the branded lid closes. |

The price, preparation time, description, menu thumbnail and logos come from the project. The food images, garnish scatter, layer labels and yellow paperboard box are concepts for the pitch. The brand colours were informed by the [breakfast box](../public/menu/breakfast-box.webp). Confirm packaging and ingredients with the restaurant before using the artwork as a product representation.

## Verification

Run `node --test tests/burger-motion.test.mjs` with Node 24. The tests sample the motion at 120 Hz and check the product sheet framing across eight desktop, tablet and phone layouts. Run `npm run build` for the production bundle.

## Artwork and generation prompts

Four outputs from the built-in image generation tool are packed into three WebP assets. The [bottle](../public/burger-story/squeeze-bottle.webp), [onion](../public/burger-story/onion-ring.webp) and [pickle](../public/burger-story/pickle.webp) reuse supplied cutouts. The [black](../public/brand/logos/logo-new-black.png) and [white](../public/brand/logos/logo-new-white.png) marks are applied in the renderer.

### [Ingredient texture](../public/burger-story/ingredients.webp)

The texture combines two shoots in a 1024 × 2048 atlas. Both bun halves, beef and cheddar use the [menu photograph](../public/menu/beef-burger.webp) as a reference. Each has an independent crop, mesh and motion track.

Make a 2:3 portrait transparent PNG food ingredient sheet for a photoreal restaurant commercial. Use the restaurant reference for warm, properly BAKED golden-brown sesame bread and a rich charred beef patty with a very delicate appetizing sheen. Deconstruct it. EXACTLY FOUR INDIVIDUAL OBJECTS, one per horizontal row. Generous clean transparent vertical separation between each piece. The meat and cheese must be completely separate single isolated pieces. Top to bottom:
1) One single upper half of a fresh warm sesame burger bun, rich medium caramel brown on top, honey-golden sides, golden buttery edge and fine bread pores. A subtle satin baked finish with soft broad highlights from the window, a few tiny wrinkles. No wet glare or plastic coating. Attractive scatter of ivory sesame seeds. Low gently rounded dome with a straight cut bottom edge.
2) JUST ONE separate thin orange-gold square cheddar cheese slice, mouthwatering and smooth with soft satin reflections, lying horizontally like a thin softened napkin in midair. Thin layer with one gently sagging pointed front corner like the cheese in the reference. Full slice in ONE piece, oriented flat and wide as when seen on a burger. No meat or bread under the cheese. No drips.
3) One completely naked dark brown flame-grilled beef patty. Well cooked through, deep chestnut crispy seared craggy charred edges and juicy texture with small glistening spots of rendered fat catching the light. Deep warm brown crust, distinct real food texture. NO CHEESE whatsoever on this patty. No pink, no raw spots, no buns or vegetables.
4) Lower half of the same soft sesame bun, same diameter, cut face up, crisp golden brown toasted face, tiny pores, honey caramel brown along sides, subtly butter-toasted. Bread by itself.
Photographed in the exact same position at the same scale for each layer. Four objects one above the other, each about 88 percent of the image width, all centered. All seen DIRECTLY FROM THE FRONT, low almost perfectly horizontal camera about 6 degrees above, long telephoto 100 mm lens, no overhead view. All horizontal faces largely foreshortened. Crisp DSLR product photography using a warm diffused softbox from upper left and subtle backlight. Keep soft restrained natural sheen, NO loud shine, no bright white blown highlights or oil slick. Sharp food texture. Do not let the pieces touch or overlap. NO other ingredients, no floating sesame seeds, no plate, no tables, no shadows or lettering. This is four individually isolated pieces of real food, useful as transparent cutouts, no backgrounds, no grill marks on bread.

Only the sauce, lettuce and tomato from the earlier generation below are used.

Create a single VERTICAL portrait 2:3 cutout ingredient sheet with a transparent background for a documentary photograph of a real hamburger. Exactly SIX horizontal, separate rows, no other elements, the pieces do not touch. Professionally shot by a restaurant food photographer using a large diffuse window on the left and a white bounce; soft, low-contrast light, accurate texture, realistic handcrafted irregular edges. NO hot spots, no shiny or lacquered surfaces, no white reflections, absolutely no artificial gloss, no plastic or cartoon shapes, no CGI. Unretouched honest ingredients with slight imperfections. All six pieces from the SAME burger at the SAME size and shot from the exact same angle, camera almost horizontal at a shallow 5 degrees elevation, long 100 mm lens, everything sharp. Each piece is wide, centered, approximately 86% of image width, a realistic air gap above and below each piece. Each ingredient shown lying flat as on a burger.
Row 1: the top half alone of a pale golden brown hand-baked sesame burger roll with a soft matte thin crust lightly dusted with flour, tiny wrinkles, scattered real white sesame seeds and a slightly darker lightly toasted top. Fluffy, flat cut bottom and natural rounded dome. NO egg wash, no glaze.
Row 2: a shallow, WIDE, thin layer of muted light peach-colored house burger sauce spread horizontally to the width of the bun, naturally ruffled irregular edges, paprika specks. Sauce alone, like the layer under the bun.
Row 3: a thin, wide layer of fresh green leaf lettuce with crinkled edges, natural darker green veins, crisp and irregular.
Row 4: two flat thin tomato rounds slightly overlapping horizontally to together match bun width. Natural red, seen nearly edge on.
Row 5: one delicious thin smashed beef patty with deep brown dry seared edges, multiple craggy natural crevices and fine crisp texture. A single SOFT MATTE THIN SQUARE slice of mild golden cheddar gently draping over the patty at one corner, sharp folded corner. NO liquid cheese, no drips, no shiny glaze. Meat and cheese as one.
Row 6: bottom half of the same low round soft light golden bun, toasted cut face up, showing fluffy porous real bread crumb at the cut.
All six food pieces are isolated with transparent air in between, precisely aligned in a straight column, no background, no shadows, no plates, no scattered crumbs, no text anywhere. No duplicate pieces.

### [Two-piece box](../public/burger-story/box.webp)

The renderer adds the [houbara motif](../public/brand/motifs/hubara-bird-motif.png) and logo to the moving lid.

Create a photorealistic studio product photograph, portrait 2:3 transparent PNG, for a VFX compositing plate. Exactly two separate parts of a single square premium takeaway burger packaging box, the TOP LID floating a long way directly above the empty lower tray. TWO horizontal rows, same width, matching sizes, huge totally transparent gap in the middle. Box designed to hold a gourmet burger. Matte, warm, rich sunflower yellow printed offset on heavyweight fine textured paperboard with subtle realistic paper fibres, precision folded diagonal corner seams, tiny thumb cutout at front bottom center of lid. Unadorned brand-new packaging. Very clean solid YELLOW surfaces, NO printing, no design or patterns, NO WORDS OR LOGOS (applied later), no food. Soft, diffuse window light from upper left, slightly darker kraft paper edges, understated natural shadows only within the box. Looks like an expensive real life packaging design photograph. No external shadows, no table, no background.
FRONT ELEVATION, straight towards the front wall flush, no visible side walls, long telephoto lens from about 12 degrees ABOVE, front face is a straight rectangle parallel with bottom edge of photograph. Both box halves must be completely visible with clear margin, each at 89% image width. Both in the same orientation, positioned exactly one above the other, aligned vertically, and realistic identical perspective. No tilt.
TOP HALF OF IMAGE: The removable upper cover of the box alone, facing down and ready to be lowered onto the base. Show the flat sunny yellow square top viewed from slightly above, and a wide absolutely BLANK flat yellow front panel of the lid about 40% as tall as it is wide, extending DOWN from top to cover most of the burger when the box closes. Rectangular and straight, sides vertical, no protruding flaps. It is an inverted tray with the opening on the bottom, so the interior is not visible.
BOTTOM HALF OF IMAGE: its matching EMPTY open lower square tray alone, facing up waiting for a burger. A medium depth paperboard box base with low straight front wall about 22% as high as it is wide, same yellow, warm natural unbleached kraft cardboard inside completely empty. Show inside of the base slightly. This is a two-piece lift-off lid box, NOT a hinged clamshell box. Exactly these two separated objects only, no extras.

### [Empty stage](../public/burger-story/stage.webp)

One immaculate empty studio background plate for cinematic premium food advertising, ultra widescreen 16:9 landscape. Match the color grade, lighting and camera of this reference. REMOVE THE BURGER AND SAUCE AND ALL FOOD COMPLETELY. Show ONLY empty space and empty surface. Front-on shot from a slightly elevated viewpoint of a clean, very dark charcoal-black, finely textured matte slate counter occupying ONLY the lower 22 percent of frame with a softly blurred horizon. Provide a natural soft golden amber oval pool of grazing light in the middle of the counter near the bottom of the frame, a subtle reflection from the dark stone. Behind it, moody near-black espresso studio backdrop with low-key glowing warm amber backlight bloom at upper center-right softly fading to true black on the left, illuminated atmospheric smoky haze in the back, a few thin real wisps of steam backlit in the mid distance, cinematic photographic depth of field. Silky, restrained, exquisitely natural. Very dark all around the outer edges. No props, no food, no flour or fire, no logos, no corner, no words. One single empty photoreal background for compositing.
