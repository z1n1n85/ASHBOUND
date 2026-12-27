from PIL import Image
from pathlib import Path
src=Path(r'C:/Users/METAL-~1/AppData/Local/Temp')
out=Path(r'C:/Users/metal-fox8/Documents/GitHub/ASHBOUND/assets/monuments')
out.mkdir(exist_ok=True)
for name,key,size in [('statue','f79adb02-31f0-4d2e-8557-7ce94a14fe81',(224,320)),('wreck','0e435178-3308-4164-ae6a-7bce1aa5e8e5',(256,192)),('fountain','c5a7ccc2-a066-459b-9251-17a3ad541be5',(224,320))]:
 im=Image.open(next(src.glob('codex-clipboard-'+key+'*'))).convert('RGBA')
 p=im.load()
 for y in range(im.height):
  for x in range(im.width):
   r,g,b,a=p[x,y]
   if max(r,g,b)<18:p[x,y]=(0,0,0,0)
 im.thumbnail(size,Image.Resampling.LANCZOS)
 im.save(out/(name+'.png'))
 print(name,im.size)
