"""Tính mặt nạ môi (đỉnh nào tô son) từ màu da quanh miệng, ghi moi-son.json."""
from dung import *
from PIL import Image
im=np.array(Image.open(D+'skins/young_asian_female/textures/young_lightskinned_female_diffuse3.png').convert('RGB')).astype(float)
vuv={}
for f,u in zip(F,FU):
    for a,c in zip(f,u): vuv[a]=UV[c]
c = V[LUOI].mean(0)
S={}
for i in range(13380):
    x,y,z=V[i]
    if abs(x)<.35 and abs(y-c[1])<.3 and z>c[2]:
        u=vuv[i]; p=im[int((1-u[1])*511),int(u[0]*511)]
        S[i]=(round(x,3),round(y,3),round(z,3),int(p[0]-p[1]),[round(q*512) for q in u])
W={}
for k,v in S.items():
    if v[4][0]<440 or v[4][1]<60 or v[1]>5.355 or v[1]<5.09: continue
    t=min(max((v[3]-60)/16,0),1); 
    if t>0: W[k]=t
# đối xứng
al=[i for i in S]; P=np.array([V[i] for i in al])
R={}
for k in al:
    m=al[int(((P-V[k]*[-1,1,1])**2).sum(1).argmin())]; w=(W.get(k,0)+W.get(m,0))/2
    if w>.05: R[k]=round(float(w),3)
json.dump(R,open(DAY + '/moi-son.json', 'w')); print(len(R))
