import sys
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
a,b,out=sys.argv[1:]
ims=[Image.open(x).convert('RGB') for x in [a,b]]
cells=[(0,560,75,966,433),(1,1320,188,1760,646),(1,15,187,420,645),
       (0,572,470,966,764),(1,463,186,848,645),(1,875,186,1300,645)]
atlas=Image.new('RGBA',(768,352))
for i,(src,x,y,w,h) in enumerate(cells):
 im=ims[src].crop((x,y,w,h)); rgb=np.asarray(im).astype(float)
 score=rgb[:,:,1]-rgb[:,:,0]
 lab,_=ndi.label(score>5); bins=np.bincount(lab.ravel()); bins[0]=0
 mask=ndi.binary_fill_holes(lab==bins.argmax()); assert mask.sum()>8000
 rim=ndi.binary_dilation(mask,iterations=2)&~mask
 alpha=np.where(mask,255,np.where(rim,np.clip((score+26)/31,0,.8)*255,0))
 cellsn=ndi.distance_transform_edt(~mask,return_distances=False,return_indices=True)
 color=np.where(mask[:,:,None],rgb,rgb[tuple(cellsn)])
 sprite=Image.fromarray(np.dstack([color,alpha]).astype(np.uint8),'RGBA')
 sprite=sprite.crop(sprite.getbbox())
 sprite.thumbnail((130,130),Image.Resampling.LANCZOS)
 atlas.alpha_composite(sprite,((i%4)*192+(192-sprite.width)//2,(i//4)*176+155-sprite.height))
atlas.save(out,'WEBP',quality=91,method=6)
