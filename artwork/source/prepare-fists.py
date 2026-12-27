from PIL import Image
from pathlib import Path
src=next(Path(r'C:/Users/METAL-~1/AppData/Local/Temp').glob('codex-clipboard-65f6f98f-f3e9-4372-b8f3-536dcbc2d818*'))
im=Image.open(src).convert('RGBA')
out=Path(r'C:/Users/metal-fox8/Documents/GitHub/ASHBOUND/assets/items/fists.png')
out.parent.mkdir(exist_ok=True)
crops=[]
for row in range(2):
 for col in range(6):
  x0=col*im.width//6;x1=(col+1)*im.width//6
  y0=row*im.height//2;y1=(row+1)*im.height//2
  tile=im.crop((x0,y0,x1,y1))
  px=tile.load()
  for y in range(tile.height):
   for x in range(tile.width):
    r,g,b,a=px[x,y]
    if max(r,g,b)<15:px[x,y]=(0,0,0,0)
  crops.append(tile.resize((112,112),Image.Resampling.LANCZOS))
sheet=Image.new('RGBA',(112*6,112*2))
for i,t in enumerate(crops):sheet.paste(t,((i%6)*112,(i//6)*112))
sheet.save(out)
