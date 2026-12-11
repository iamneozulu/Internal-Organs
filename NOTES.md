# Next-phase wishlist — implemented

- [x] add button to splay out organs for a better view at the flow of blood, make veins system compatible with it
  - `Splay` top-bar toggle; authored per-organ offsets + radial fallback; damped animation.
  - Camera switches to front view, locks rotation, keeps pan and wheel zoom.
  - Blood circuits bake compact + splayed position LUTs and cross-fade with `uSplay`; tubes morph between matching curves.
- [x] make the playback functionality less like a video player and more simple. a pause button and progress bar scrub is all that's needed
  - Transport is now pause/play + scrubber + elapsed seconds. Restart/skip/speed remain in the core API for embeds and tests.
- [x] when taking an organ offline, make it auto splay and then instead of just in a menu make the failure points show up on the organs themselves by highlighting the organs and the information hovering above the organ which is then selectable to show more information
  - Auto-splays on the first offline organ and returns compact on Restore all.
  - Projected failure chips for every affected organ; vital organs are larger and heavier.
  - Chips select the organ, open the detail card, and the card lists that organ's failure events in order.
- [x] make orbit more go to the front and disable orbit controls
  - Splay mode uses a front-on camera and disables rotation only. Empty-canvas click and Escape reset to the front.
- [x] make the theme more 8bit and video gamey, I plan on adding lowpoly looking organs
  - Bundled Silkscreen pixel font (OFL), hospital green/orange/red palette, square corners, hard shadows, pixel blood sprites, CRT scanlines.
  - Placeholders rebuilt with fewer facets, per-face tone variation and crisp edge lines.
  - Audit kept pathology colours (green good, orange bad, red severe/fatal) distinct from blood red/blue.
