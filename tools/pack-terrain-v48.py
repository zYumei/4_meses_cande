"""Pack existing tangent normals and roughness (alpha) to reduce sampler count.
Run from project root; requires Pillow. Original assets are never overwritten."""
from pathlib import Path
from PIL import Image
out=Path('assets/private/v48');out.mkdir(exist_ok=True,parents=True)
inputs={
'leaf':('assets/private/v43/floor-Normal.jpg','assets/private/v43/floor-Roughness.jpg'),
'dirt':('assets/presentation3d/v41/dirt-normal.jpg','assets/presentation3d/v41/dirt-rough.jpg'),
'grass':('assets/presentation3d/v41/drygrass-normal.jpg','assets/presentation3d/v41/drygrass-rough.jpg'),
'mud':('assets/private/v44/mud_forest-normal.jpg','assets/private/v44/mud_forest-rough.jpg'),
'gravel':('assets/private/v44/river_small_rocks-normal.jpg','assets/private/v44/river_small_rocks-rough.jpg'),
'rock':('assets/private/v44/mossy_rock-normal.jpg','assets/private/v44/mossy_rock-rough.jpg')}
for key,(normal,rough) in inputs.items():
 im=Image.open(normal).convert('RGB').resize((1024,1024),Image.Resampling.LANCZOS).convert('RGBA')
 # Three.js roughness samples the green channel.
 r=Image.open(rough).convert('RGB').getchannel('G').resize(im.size,Image.Resampling.LANCZOS)
 im.putalpha(r);im.save(out/f'{key}-normal-rough.png',compress_level=6)
 print(key,im.size)
