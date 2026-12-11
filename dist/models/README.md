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
