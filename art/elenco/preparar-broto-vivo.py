import sys
from PIL import Image
import numpy as np
from scipy import ndimage as ndi

im=Image.open(sys.argv[1]).convert('RGB')
w,h=im.size
out=Image.new('RGBA',(768,352))
for i in range(8):
    c,r=i%4,i//4
    a=np.asarray(im.crop((round(w*(c+.035)/4), round(h*(r+.142)/2),
                         round(w*(c+.965)/4), round(h*(r+.835)/2)))).astype(float)
    score=a[:,:,1]-a[:,:,0]
    labels,n=ndi.label(score>5)
    count=np.bincount(labels.ravel()); count[0]=0
    mask=ndi.binary_fill_holes(labels==count.argmax())
    assert mask.sum()>9000
    rim=ndi.binary_dilation(mask,iterations=2)&~mask
    alpha=np.where(mask,255,np.where(rim,np.clip((score+28)/32,0,.85)*255,0))
    idx=ndi.distance_transform_edt(~mask,return_distances=False,return_indices=True)
    rgba=Image.fromarray(np.dstack([np.where(mask[:,:,None],a,a[tuple(idx)]),alpha]).astype('uint8'),'RGBA')
    rgba=rgba.crop(rgba.getbbox())
    rgba.thumbnail((132,128),Image.Resampling.LANCZOS)
    out.alpha_composite(rgba,(c*192+(192-rgba.width)//2,r*176+155-rgba.height))
out.save(sys.argv[2],'WEBP',quality=91,method=6)
