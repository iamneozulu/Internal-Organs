# Model drop-in folder

Put authored organ assets here, named after their organ id:

```
public/models/brain.glb
public/models/heart.glb
public/models/lungs.glb
...
```

The loader looks for `<id>.glb` first, then `<id>.gltf`. A missing file is expected: the
generic low-poly primitive placeholder stays visible. Assets are centred and scaled to the
organ's `targetHeight`, and their materials are converted to flat, unlit materials by default.
Models follow the organ's splayed position automatically, so keep geometry centred on the
organ origin and favour low facet counts / flat-shaded surfaces to match the 8-bit look.

See the root `README.md` for the full contract, including the `lighting: 'standard'` opt-out
and the optional explicit `model` path in `src/anatomy/organs.data.js`.

## Body outline

`body.glb` is a special case: it replaces the procedural body silhouette rather than an organ.
Author it as one static, low-poly mesh in a wide T-pose, feet on the floor, centred on the
origin. It is fitted to 1.74 m, reduced to edge lines, drawn behind the organs, tinted by the
condition theme and faded in splay. It is never selectable. If the file is missing or invalid,
the procedural figure is used instead.
