import json,sys
C=json.load(open('comps.json'));S=json.load(open('sims.json'))
a,b,st=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); amin=int(sys.argv[4]) if len(sys.argv)>4 else 20
for i in range(a,b,st):
    L=sorted([c for c in C[i] if c[6]>=amin],key=lambda c:c[0])
    print(i,S[i][:4] if S[i] else None,' '.join(f"[{c[0]}-{c[2]}x{c[1]}-{c[3]} a{c[6]} {'d' if sum(c[7])<300 else 'c'+str(c[7])}]" for c in L[:9]))
