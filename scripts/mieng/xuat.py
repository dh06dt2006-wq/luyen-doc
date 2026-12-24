"""Xuất vị trí đỉnh vùng miệng cho mọi khẩu hình (biến hình mượt trong app) và đường giữa mặt (hình cắt ngang)."""
import sys
from dung import *
RA = sys.argv[1]
ds=list(KHAU_HINH); P=np.stack([nan(KHAU_HINH[k])[:13380] for k in ds])
dong=(np.abs(P-P[0]).max(2).max(0)>.0015)&(V[:13380,2]>.3)&(V[:13380,1]>4.3)
tam=[]
for f in F:
    if any(dong[i] for i in f): tam.append((f[0],f[1],f[2])); tam+= [(f[0],f[2],f[3])] if len(f)>3 else []
ids=sorted({i for t in tam for i in t}); m={a:i for i,a in enumerate(ids)}
goc=np.array([0,5.4,.9]); q=np.round((P[:,ids]-goc)*20000).astype('<i2')
tri=np.array([[m[i] for i in t] for t in tam],'<u2')
open(RA+'/mieng.bin','wb').write(q.tobytes()+tri.tobytes())
TREN=[5134,294,5054,297,302,307,312,317,343,5072,5342,362,455,466,467,509,468,474,520,537,554,571,588,605]
DUOI=[540,523,493,494,513,495,496,492,5337,491,724,733,5162,5211]; TRONG=[557,574,591,608]
r=lambda a:[[round(float(p[2]),3),round(float(p[1]),3)] for p in a]
J={'dinh':len(ids),'tam':len(tri),'khauHinh':ds,'tiLe':20000,'goc':goc.tolist(),'nhin':GOC,
 'giua':{k:{'tren':r(P[i][TREN]),'duoi':r(P[i][DUOI]),'trong':r(P[i][TRONG]),'ham':round(KHAU_HINH[k].get('_ham',KHAU_HINH[k].get('open',0))*.30,4)} for i,k in enumerate(ds)}}
json.dump(J,open(RA+'/mieng.json','w'),ensure_ascii=False,separators=(',',':')); print(len(ids),len(tri),os.path.getsize(RA+'/mieng.bin'),os.path.getsize(RA+'/mieng.json'))
i=ds.index('nghi'); print(J['giua']['nghi']); print(J['giua']['a'])
