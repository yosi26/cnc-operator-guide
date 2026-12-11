# Instructions for AI agents and editors

This repository is a static Hebrew (RTL) web app: a shop-floor guide for CNC machine operators.
It is served by GitHub Pages from the `main` branch root. There is **no build step**: edit a file, commit, and the site updates.

Live site: https://yosi26.github.io/cnc-operator-guide/

## File map

| File | What it holds |
|---|---|
| `index.html` | Page shell and the ordered list of `<script>` tags. Script order matters. |
| `css/styles.css` | All styling. Colors are CSS tokens in `:root`, with a dark palette below it. |
| `js/data/01-machines.js` | Machine families, controller generations, safety lists, the 12 3D model descriptions (`D.catalog`, `D.controls`, `D.functions`, `D.safety`, `D.models`, `D.service`). Creates the global `D`. |
| `js/data/02-procedures.js` | Step-by-step operating cards (`D.proc`). `m` = `lathe` or `mc`; `c` = which controllers (`smooth`, `matrix`, `640`). |
| `js/data/03-alarms-program.js` | Alarm ranges and alarms (`D.alarmRanges`, `D.alarms`, `D.plc`), MAZATROL units (`D.units`), G/M codes, current line-up, timeline. |
| `js/data/04-maintenance-trouble.js` | Maintenance checklists (`D.maint`), troubleshooting (`D.trouble`), material table (`D.mats`), thread table. |
| `js/data/05-solidcam.js` | The SolidWorks / SolidCAM chapter (`D.cam`). |
| `js/calc.js` | Calculator formulas (`CALC`) and calculator definitions (`D.calcs`). |
| `js/models3d.js` | The schematic 3D machine models (three.js r128). One builder per machine architecture. |
| `js/app.js` | Router, pages, search. Pages are functions: `home`, `operate`, `models`, `alarms`, `calc`, `program`, `maint`, `trouble`, `machines`, `safety`, `cam`, `more`. |
| `js/vendor/` | three.js r128, OrbitControls, GLTFLoader and the meshopt decoder (all r128). Do not edit. |
| `models/` | Real-look machine shells (`.glb`), used on the 3D page around the moving schematic parts. |
| `OperatorGuide-CNC.apk` | Android app (WebView wrapper with a bundled copy of the site). |
| `android/` | Source of the Android wrapper and `build-apk.sh`. |
| `OperatorGuide-CNC-Windows.zip` | Windows app (Electron). Unzip and run `OperatorGuide-CNC.exe`. Built by `desktop/build-win.sh`. |
| `desktop/` | Source of the Windows wrapper. With internet the app shows the live site file by file and keeps a copy, so site changes (new pages, new models) reach it with no rebuild; offline it opens the last copy it saw, or the copy built into the zip. The .glb models are not inside the zip (GitHub's 100 MB file limit): each is fetched once at full size and kept. Rebuild only when `desktop/main.js` changes. |

## Text markup inside data strings

- `[[TOOL DATA]]` renders as a key cap (use for on-screen key and menu names, written exactly as on the controller).
- `**bold**` renders bold.
- Strings are JavaScript template literals in backticks. Do not put a backtick or `${` inside them.

## Rules set by the owner

1. All user-facing text is Hebrew, right-to-left. Key names, G-codes and model names stay in English.
2. No logos and no branding of any company. Do not add the names or contact details of machine dealers or the machine manufacturer as branding. Technical names of machine series and of the controller (INTEGREX, QUICK TURN, MAZATROL, key names) stay, because operators need them.
3. Do not copy text from manufacturer manuals. Write short procedures in your own words.
4. Keep the disclaimers: this is an independent aid, the machine's own manuals decide, and the 3D models are schematic and not to scale.
5. Accuracy over volume. Do not invent alarm numbers, parameters, key names, specifications or cutting data. If a fact depends on the machine model, say so in the text.
6. Safety warnings (`w:` arrays, `D.safety`) may be extended but not removed or softened.
7. Keep it simple: plain files, no frameworks, no build tools, no external scripts beyond the Google Fonts stylesheet.

## How to add things

- **Operating card:** add an object to `D.proc` in `02-procedures.js` with `id`, `m`, `c`, `cat` (one of `D.procCats`), `t` (title), `s` (steps), optional `pre`, `w` (warnings), `n` (notes).
- **Alarm:** add `{n, nm, sev, he, act}` to `D.alarms`. `sev` is `crit`, `warn` or `info`.
- **Troubleshooting item:** add `{id, t, tags, c, f}` to `D.trouble`.
- **Calculator:** add an entry to `D.calcs` with fields `f`, a `run(i)` function returning `{o:[[label,value,unit]], w, n}`, and formula lines `fm`.
- **New page:** write a function in `js/app.js`, add it to `PAGES` and `ROUTES`, and add a tile on `home` or `more`.

## Real-look shells (`models/*.glb`)

A machine in `D.models` can have a real-look exterior around its moving schematic parts. Today `integrex` (two looks), `hqr` (`models/hqr-machine.glb`) `vmc` (`models/vcn-machine.glb`, a VCN-530C) `hmc` (`models/hcn-machine.glb`, an HCN-5000) `vtc` (`models/vtc-machine.glb`, a VTC-800) `fjv` (`models/fjv-machine.glb`, an FJV-35) `bridge5` (`models/versatech-machine.glb`, a VERSATECH V-100N) `integrexv` (`models/e1060v-machine.glb`, an INTEGREX e-1060V) `variaxis` (`models/variaxis-machine.glb`, a VARIAXIS i-700) `multiplex` (`models/multiplex-machine.glb`) and `qtmsy` (`models/quickturn-machine.glb`, a QUICK TURN 250MSY) have one.

- `looks`: one or more real-look versions, each `{id, label, glb, real}` (a button each). `glb` is the path of the model file.
- `real.k` and `real.o`: scale and offset that place the shell in schematic coordinates (`schematic = glb * k + o`).
- `real.floor`: height of the shell's floor, where the ground grid moves to.
- `real.hide`: schematic parts hidden in this mode because the shell has its own (for example the control panel).
- `real.views`: camera positions for the view buttons. A third value in a view sets the shell mode (0 transparent, 1 full, 2 hidden).
- `real.move`: pieces of the .glb (by node name) that follow sliders. Each entry is `[axis, 't', [dx,dy,dz] per slider unit, slider value where the piece sits as in the file]` or `[axis, 'r', [axis direction], start value in degrees, [pivot x,y,z]]`, all in .glb units. When `move` is set, the schematic parts are hidden except the workpiece; `parts`, `axes` and `fx` limit the lists shown; `names` and `vals` rename axes and set their start values; `pick` makes .glb pieces tappable as schematic part ids; `light` adds ambient light.
- `real.lims` sets a slider's range for that look (`{axis:[min,max]}`), and `real.moving` names the moving pieces in the note under the model.
- The HQR model (`models/hqr-machine.glb`, about 32 MB, the owner's Meshy model with the logos painted out) is one mesh split into nodes: `turret_upper`, `turret_lower`, `chuck_main`, `chuck_sub`, `spindle_sub` and `body`. The split is by position, so a few small fragments may stay on the body.
- The VCN-530C model (`models/vcn-machine.glb`, about 32 MB) came already split by the owner into nodes; they were renamed `table_x`, `saddle_y`, `head_z`, `magazine`, `panel`, `base_front` and `body`, and the logos were painted out.
- The HCN-5000 model (`models/hcn-machine.glb`, about 33 MB) has its spindle along its own x axis, so its parts sit under a root node `hcn` turned -90° about Y to match the schematic; `move` vectors are in the parts' own (unturned) units. The column was split into `column_x` and `head_y`. `real.hide` lists schematic parts (here `apc`) whose workpieces stay hidden in this mode.
- The VTC-800 model (`models/vtc-machine.glb`, about 33 MB): the owner's node 18 (column plus head) was split into `column_x` (centroid z < 0.32) and `head_z`; the raised arm strip on the roof was split out as `arm_x`. `column_x`, `arm_x` and `top_plate` move with X; `head_z` moves with X, Y and Z. `table` and `body` stay still. The Mazak marks on the side panel, the column and the control screens were painted out.
- The FJV-35 model (`models/fjv-machine.glb`, about 35 MB): the table was split out of the owner's bed node as `table_x` (centroid y > -0.47 and x < 0.12) and moves along z with X; `head_z` (head, ram and top motor) moves with Y across the beam and Z up and down. The real table nearly fills the enclosure, so X travel is short. The Mazak marks on the side panel, the head and the control screen were painted out.
- The VERSATECH model (`models/versatech-machine.glb`, about 32 MB): the table was split out of the bed as `table_x` and moves along z with X; the head's lower part (centroid y < 0.21) was split out as `bhead`. `head_z` moves with Y and Z; `bhead` also turns with B about z and C about y, both through the pivot [.04,.12,.41]. The model's head leans 25°, so B's start value is 25 and B=0 is a vertical spindle. The Mazak and VERSATECH marks and the control-screen brand were painted out.
- The INTEGREX e-1060V model (`models/e1060v-machine.glb`, about 32 MB) came as one mesh; it was split into `table_x` (round table base, radius < 0.285 around x -0.092, z 0.359), `table_c` (its turning top, y > -0.215) and `bhead` (the tilting head). The head sits over the table centre in x, so in this look Y moves the head forward and back (along z) instead of across, and `names` relabels Y. B=0 is a vertical spindle; the model's head leans 37°. Z uses a smaller step than the schematic so the long head stays under the roof.
- The VARIAXIS i-700 model (`models/variaxis-machine.glb`, about 31 MB): the owner's head node was split into `head_x` (top housing, stays still) and `head_z` (spindle unit, centroid z > 0.12 and y < 0.44), which moves with X and Z. `cradle_a` tilts with A and `table_c` also turns with C about its own (tilted) axis; both slide with Y. The model's cradle is tilted 26°, so A's start value is 26 and A=0 is a level table. Its nodes have several primitives each, so read every primitive when measuring. The Mazak and VARIAXIS i-700 marks and the MAZATROL brand on the screen were painted out.
- The MULTIPLEX model (`models/multiplex-machine.glb`, about 32 MB) has two spindles facing each other. Its scale k is 4.5, larger than the other lathes, so that both real chucks line up with the schematic twin lathe's chucks and workpieces. Nodes: `turret_upper` (X1/Z1), `turret_lower` and `slide_lower` (X2/Z2), `chuck_main` (split from `head_main`, turns with C), `spindle_sub` and `chuck_sub` (move with W; the chuck also turns with C). The Mazak MULTIPLEX mark on the side panel was painted out.
- The QUICK TURN 250MSY model (`models/quickturn-machine.glb`, about 33 MB) sits under `qtmsy` at k 3.5, so that the real chuck lines up with the schematic chuck and workpiece. Nodes: `turret` (split from `model_part5` by position and dark texture colour, so the light plate behind it stays put; moves with X, Y and Z), `chuck_main` (split from `model_part1`, turns with C) and `tail_unit` (the right-hand unit, split from `model_part4`, moves with W). The right-hand unit sits below the spindle line in the AI model, so the transfer fixture is left out and the T (turret index) slider is hidden. The Mazak QUICK TURN 250MSY label on the left door was painted out.
- The multitasking machine uses `models/multitask-machine-hq.glb` at full quality (about 79 MB, 4096 textures), at the owner's request.
- In this mode the schematic parts get metal and paint finishes (`REAL` in `js/models3d.js`) instead of the axis colours, and a part flashes in its axis colour while its slider moves. Plain schematic mode is unchanged.

Rules for a shell file: one mesh is fine, but its fused interior and the window glass must be cut out so the moving parts show through the window; all logos, badges and brand or model lettering must be removed from every texture (color, normal and metal/rough maps); keep the file around 3 MB or less (meshopt geometry, WebP textures at 2048).

Direct links: `#models/<model id>` opens a machine on the 3D page; add `/v1`, `/v2` (a look id) or `/s` (schematic), e.g. `#models/integrex/v1`.

## Checking a change

Open `index.html` in a browser (a local static server or the file itself) and check the browser console for errors on every page, including the 3D page with each of the 12 models.
A syntax error in any data file breaks the whole app, so validate JavaScript syntax before committing.

## The Android app

The APK (served inside the app from `https://appassets.androidplatform.net/`, so .glb files load) contains its own copy of the site, including `models/`, so it does **not** change when the site changes.
To update it, run `android/build-apk.sh` (needs the Android SDK) and commit the new `OperatorGuide-CNC.apk`.
The signing key is not in this repository. An APK signed with a different key cannot be installed over the old app; the old one must be uninstalled first.
