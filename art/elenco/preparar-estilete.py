import sys
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
original, extra, dest = sys.argv[1:]
imgs=[Image.open(f).convert('RGB') for f in (original,extra)]
atlas=Image.new('RGBA',(4*192,4*176))
for row,(src,half) in enumerate([(0,0),(1,0),(0,1),(1,1)]):
 im=imgs[src]
 for stage in range(4):
  w,h=im.size
  # Vieram em contato próximo nas laterais; os limites são os centros dos vãos.
  cuts=([0,391,824,1255,1774] if src==0 else [0,393,798,1250,1774])
  x1,x2=[round(w*p/1774) for p in cuts[stage:stage+2]]
  y1,y2=([62,442] if half==0 else [468,819]) if src==0 else ([37,455] if half==0 else [470,850])
  crop=im.crop((x1,round(y1*h/887),x2,round(y2*h/887)))
  c=np.array(crop).astype(float)
  label,n=ndi.label(c[:,:,1] > c[:,:,0]+5)
  counts=np.bincount(label.ravel()); counts[0]=0
  foreground=ndi.binary_fill_holes(label==np.argmax(counts))
  rim=ndi.binary_dilation(foreground,iterations=2)&~foreground
  score=(c[:,:,1]-c[:,:,0])
  alpha=np.where(foreground,255,np.where(rim,np.clip((score+27)/31,0,.86)*255,0))
  nearest=ndi.distance_transform_edt(~foreground,return_distances=False,return_indices=True)
  rgb=np.where(foreground[:,:,None],c,c[tuple(nearest)])
  cut=Image.fromarray(np.dstack((rgb,alpha)).astype(np.uint8),'RGBA')
  box=cut.getbbox()
  assert box and box[2]-box[0]>100 and box[3]-box[1]>100,(stage,row,box)
  cut=cut.crop(box)
  # Conserva as diferenças de volume, mas alinha o eixo e a ponta inferior.
  maxw=[123,152,164,177][stage]
  maxh=[122,137,144,151][stage]
  cut.thumbnail((maxw,maxh),Image.Resampling.LANCZOS)
  atlas.alpha_composite(cut, (stage*192+(192-cut.width)//2,row*176+155-cut.height))
atlas.save(dest,'WEBP',quality=90,method=6)
