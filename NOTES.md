# Implementation notes

All next-phase wishlist items are complete: splay, simplified playback, on-organ
failure chips, front-on splay camera, 8-bit hospital theme, pan in splay,
condition-driven site theme, reworked splay placement, `body.glb` outline,
mobile support and the clinical outcome overlay.

See `README.md` for the current architecture and contracts.

- [x] DEAD/UNCONSCIOUS pop-up has an `×` button; it hides the current card and
  returns when the cascade reaches the next clinical state.
- [ ] make the DEAD/UNCONCIOUS pop up have an x button to remove it off screen
