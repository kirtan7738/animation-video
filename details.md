# Details that make a film feel real

Use at steps 1b, 2, 3 and 6. Sections 1 to 5 are for **every style**. Section 6 is only for a realistic or 3D look. Section 8 has special words and a text for prompts. Places have their own file, `places.md`.

Details never repair a weak story. The opening line, the plain-shape draft, the user's yes and the stranger stay as they are.

## 1. Shot sheet (step 1b): six short answers for each shot
| Answer | Example |
|---|---|
| What happens, at which second | At 8 s the first drops fall, at 9.3 s the umbrella opens |
| Camera: distance, height, one move | 3 m behind, 1.4 m high, slowly back to 4 m |
| Light: from which lamp, sun or screen | Amber from the shop windows on both sides |
| Sound: near, middle, far | Boots, cups behind glass, sea |
| Speed: calmer or faster than the shot before | Slowest moment of the film |
| What must **not** be there | Rain before 8 s, open umbrella while dry |

**Do the numbers fit?** Work it out before drawing:
- Way = speed x seconds. Speed = step length x steps a second. Calm walk: about 1.0 to 1.2 m/s, 100 to 110 steps a minute, 0.6 m a step.
- All houses, trees or lamps fit into that way at their real width. Too many: fewer things or a longer way.
- Pictures = seconds x pictures a second.

**Set up, then use.** The thing that matters later is seen early, doing nothing special (a closed umbrella in the hand). It changes when the story gives a reason, not before.

## 2. Person sheet (step 2)
- **Black shape first.** Fill the person with black. Still clear who it is, and which way they look? Then add detail.
- Write 8 to 12 things that never change: height, hair, coat and its length, shoes, bag and which shoulder, what is in the left hand, what is in the right hand.
- **One accent colour, only on the main person** (a coral scarf). Nothing else in the film has it.
- One small fault makes a thing real: a bent rib, a loose thread, one worn button.
- Material in one line each: what it is, how it folds, how it shines.

## 3. Bodies and cloth (steps 2 and 6)
**Skeleton rig: build it once, before the first pose**
- Bones: hips, lower back, chest, neck, head. Each arm: shoulder, upper arm, forearm, hand. Each leg: thigh, shin, foot, toes. Everything hangs from the hips.
- Lengths for a realistic adult, as part of the height: thigh 0.245, shin 0.246, upper arm 0.19, forearm 0.15, hand 0.11. A cartoon has its own lengths. They stay the same in every pose and shot.
- Limits: a knee and an elbow bend one way only, up to about 140 degrees. Head turns up to about 70 degrees to each side, then the chest turns too.
- Hands: five ready shapes (hang, rest, grip, open palm, touch). Face: brows, eyelids, where the eyes look, mouth. Each can be changed on its own.
- Flat 2D: one part for each bone, turning around its joint, with round ends that overlap so no gap opens. Front, side and back are separate drawings. Change them while the joint is hidden, or in a quick turn.
- 3D: one skin over the bones. Look at shoulder, elbow, hip and knee at full bend: no thin, pinched places.
- **Test before any scene:** stand, sit, reach up, walk one double step, hold a thing with both hands.

**Parts first: faces, hands, legs, before every scene with people (the user asks for this most)**
Draw each one alone and large, put all on one sheet (`parts.jpg`), look at each, repair. Only then build the scene.
- **Face.** Write the feeling in one word, then what each part does: brows, upper and lower lids, where the eyes look, cheeks, mouth, tilt of the head. Slightly uneven brows and mouth look alive. Two people in one picture never have the same face. A face from an old film only when it fits exactly.
  - Cover the mouth: is the feeling still in the eyes? Cover the eyes: still in the mouth? Show the face alone to a stranger: which feeling?
  - A big smile pushes the cheeks up and narrows the eyes. Teeth as one light shape, not single teeth. Attractive in every feeling, fear and laughing too.
- **Hand and palm.** Which side do we see, and is it left or right? The palm is a shape of its own, about as long as the middle finger, with the ball of the thumb and one or two creases. Four fingers of different length with joints, narrower at the tips; the thumb starts low, near the wrist. The wrist is clearly narrower than the palm. Hand as long as the face from chin to hairline, a woman's a little smaller. Pressing: fingers flat and spread. Loose: half open, each a little different. Holding: the thumb stands against the fingers, and the thing covers part of them.
- **Leg.** Hip, knee, ankle first. Thigh and lower leg are about equally long; what points at us looks shorter and wider. The thigh is widest at the hip and narrows to the knee. The calf is fullest in its upper third and narrows to the ankle. The knee is a joint with folds, not a bend in a tube. Heel and toes on every foot. In a sitting person at least one whole leg can be followed from hip to foot.

**Folds in cloth**
- A fold starts where cloth is held or squeezed: shoulder, armpit, inside of the elbow, belt, back of the knee. It fades out from there. No folds in the middle of nothing.
- Heavy cloth (wool coat, blanket): few, wide, soft folds, and the hem swings late and little. Thin cloth: many, small, sharp folds, and it moves early.
- Inside a fold it is darker, on its ridge a little lighter, from the film's one light side.
- Flat 2D: 2 to 4 fold shapes for each piece of clothing, one darker tone. Painted: soft strokes along the fall of the cloth. 3D: real shape for large folds, a normal map only for small ones.
- Folds grow and fade with the movement, over at least 0.2 s. They never jump, and a still person's folds stay still.

**Walking**
- The foot rolls: heel, ball, toe. The heel of the back foot lifts late.
- A foot that carries weight stays on one spot of the ground. Fix the foot first, then bend knee and hip to reach it (two-bone IK).
- The body rises and falls about 35 mm for an adult, twice in each double step. Hips tilt, shoulders turn the other way, the head stays quiet.
- **Check:** draw one double step at the full rate of the film, then `look.py strip` with about 24 pictures of it. Does the person have weight? Do they roll, or stamp?

**Things that follow**
- Coat, hair, bag and scarf move after the body and stop after it. Heavy things later and less.
- A thing that opens or lands goes a little too far, then settles (about 0.4 s).
- Cloth, water or crowds that need a simulation: calculate them **once before the render**, save them, and read them by second. Pictures are drawn out of order, so nothing may depend on the picture before.

## 4. Weather and effects follow rules
- Every effect has a start, a cause and an end: single drops, then rain, then only drips.
- Rain is seen only near a light. None under a roof, an awning or an umbrella. It wets shoulders and ground, and makes rings in puddles.
- Water lies in low places, about a fifth of the ground. Never the whole street like a mirror.
- Order of wear on a surface: material, use, stains, dirt, water last.
- Wind has one direction for hair, cloth, rain, smoke and wires.
- Snow, dust, leaves, sparks: same questions. Where from, what stops it, what does it change?

## 5. Sound has a place (step 6)
- Steps and touches at the exact picture of contact.
- What passes on the left goes from the middle to the left ear. Behind glass or a wall it is dull.
- Far things sound later: about 0.3 s for each 100 m.
- After the loudest moment, about a second of near silence. It is felt more than another sound.
- Keep 3 to 5 sound effects that tell the story, and one quiet background. Loudness from `tools/settings.json`.
- No music is a choice, not the rule. Many viewers have the sound off, so the story must also work without it.

## 6. Realistic or 3D look only
**Light**
- You can point at the lamp behind every light. No two lamps are equally bright, a few are off. Light falls off quickly with distance.
- Warm 2,200 to 2,900 K, and one cold light at about 5,500 K for contrast. Set the exposure for the lamps, the rest may stay dark.
- **A street of many lamps** counts as one warm group. One lamp leads, and shadows follow the nearest one. Fade a shadow out before it changes lamp. Here this wins over "one light" in `places.md`.
- One list of all lamps feeds walls, ground, rain and reflections. Otherwise lights pop on and off, and mirrors do not match.
- A thin bright line (rim light) on head, shoulders and shoes separates a dark person from a dark place.
- Windows: a simple room with shelves and a lamp behind the glass, not an even yellow area.

**Wet and clear things**
- Wet ground: clear when you look down, a mirror when you look far. Long streaks on rough stone, sharp pictures only in puddles.
- Glass or clear plastic: nearly invisible in the middle, brighter at the edges.
- A drop shows the scene behind it upside down, with a dark edge and one highlight. Many small drops, few large.

**Camera**
- It moves like a person with weight: starts late, stops softly. Shake under 8 mm, none in a drawn film.
- Sharp on the person, softer behind. Lamps far behind become discs.

**Order of the picture steps**
1. Shadows and reflections. 2. Scene, with bright values kept (HDR) and smooth edges. 3. Rain and sparks as added light. 4. Haze, from depth. 5. Depth of field. 6. Motion blur. 7. Glow, only from lamp cores. 8. Tone mapping (`AgXToneMapping` is built into three.js). 9. Colour, slightly dark corners, about 2% grain.

**In Remotion**
- Grain, rain and shake come from the frame number and a fixed seed. Never from chance, the clock or `useFrame()`.
- `<CameraMotionBlur>` averages several moments. It draws the scene once for each sample and can change colours: 5 to 10 samples, and compare one still with and without it. With 3D, try ten pictures first. Four samples can show double edges in fast moves.
- Soft shadows: `PCFShadowMap`. `PCFSoftShadowMap` is out of date.
- **Cost:** 60 pictures a second is twice the work of 30, and motion blur multiplies that again. The number in the settings counts. Measure ten pictures and tell the user the time before the full render.
- Too slow? Take away in this order: motion blur samples, drops, reflection size, cloth points. Keep light, contact shadows and the walk.

## 7. Before the render
- [ ] Stills at every turning point, full size: first picture, just before and just after each change, last picture
- [ ] The first picture works as a cover, without words
- [ ] Nothing starts before its cause. No rain without a light near it
- [ ] Every lamp in a mirror is in the right place
- [ ] The accent colour is only on the main person
- [ ] **Name the five weakest points, repair them, look again.** Even when all checks pass

## 8. Special words: what they do, and when to use them
In code, use the method. For an AI picture or video app, a special word alone may do nothing: write **what the viewer sees**, and put the word behind it.

| Word | What it does | Use it when | Leave it out when |
|---|---|---|---|
| Skeleton rig, two-bone IK | Joints move the body. The foot stays fixed, the knee follows | Every film with a person or animal | Only words, objects or charts |
| Cloth folds | Clothes have weight | Every dressed person. Few shapes in flat 2D | Very simple figures without clothes |
| Practical lighting | The light comes from lamps, screens or candles you can see | Every place at night or indoors | Sun or moon is the only light |
| Low-key lighting | Mostly dark, one small lit area | Night, secret, sad or tense moments | Funny and bright films, app screens. The face is always lit: check it at 360 px wide |
| Shape grammar | A few rules build many different houses: ground floor, middle floors, roof; then windows and doors in each | A street, promenade, city, shelves or any long row | One or two houses: draw them by hand |
| Cable catenary | A wire hangs in a natural curve | Every wire, rope, light string or washing line, in every style | A wire that is pulled tight |
| Forward scattering | Rain, haze, smoke and dust glow when the lamp is **behind** them | A lamp or sun seen through rain, haze or dust | Light behind the camera: then they are almost invisible |
| Interior mapping | A window shows a room with depth, without building it | 3D, and the camera passes several windows | 2D, or a still window: draw a simple room with a lamp |
| Parallax occlusion mapping | Stones and bricks look deep, on a flat surface | 3D, camera close to the ground or wall, looking down at it | 2D, far away, or a very flat view along the surface. The outer edge stays flat |

**How to build them**
- **Shape grammar:** height = ground floor + n equal floors + roof. Split each floor into 2 to 5 equal parts, then choose for each part from a short list: window, balcony, door, shutter closed. All choices from a seed. Two neighbours never share width, colour **and** height.
- **Hanging wire:** `y = y_straight - 4 * sag * u * (1 - u)`, `u` from 0 to 1. Good while the sag is less than about a fifth of the span. Light strings: 5 to 12% sag. Bulbs hang straight down from it.
- **Glow of rain or haze:** `glow = (1 - g*g) / (1 + g*g - 2*g*cos)^1.5`, `g` about 0.75, `cos` = 1 when the lamp is straight behind the drop. Multiply by the lamp's strength at that place, and set an upper limit. In 2D: pale short lines only inside the light around the lamp.
- **Knee:** `bend = 180 - acos((thigh^2 + shin^2 - d^2) / (2 * thigh * shin))` in degrees, `d` = hip to ankle, never longer than thigh + shin. Knee points forward.
- **Parallax occlusion mapping** is not a switch in the usual three.js materials, it needs its own shader. Try the normal map first. For stones right in front of the camera, real stones are better: their edges are right too.
- **Interior mapping** also needs its own shader. For up to about ten windows, a real small box with a back wall, a shelf and a lamp is easier.

**Text for a prompt** (take only the lines that fit the film)
> - The body moves on a skeleton: each foot rolls from heel to toe and stays fixed on the ground while it carries weight, the knee follows, the hips tilt and the shoulders turn the other way (skeleton rig, two-bone IK, foot locking).
> - The heavy coat has few, wide, soft folds that start at the belt, elbow and shoulder, are darker inside, and swing a little after the body (cloth folds).
> - All light comes from lamps, windows and candles that can be seen in the picture, no two equally bright (practical lighting).
> - Most of the picture is dark and calm, one small area is lit, and the face is always easy to see (low-key lighting).
> - Every house in the row is different in width, height, colour, windows and door, but they belong to one family (shape grammar).
> - Wires and light strings hang in a soft natural curve between two fixed points, with the bulbs hanging straight down (cable catenary).
> - Rain and haze glow only around the lamps behind them, and are almost invisible elsewhere (forward scattering).
> - Behind the windows are real rooms with depth, shelves and a lamp, and the view into them changes as the camera passes (interior mapping).
> - The stones near the camera are really raised, with dark joints between them (parallax occlusion mapping).
