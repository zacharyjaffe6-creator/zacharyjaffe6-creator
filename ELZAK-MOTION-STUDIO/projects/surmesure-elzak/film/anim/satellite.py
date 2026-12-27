# Vues réelles du ciel (Sentinel-2, 8.8.2025, sans nuage ; données Copernicus, usage commercial permis avec mention) centrées sur les cinq villes.
import os, sys, numpy as np, rasterio, cv2
from rasterio.warp import transform; from rasterio.windows import Window
from concurrent.futures import ThreadPoolExecutor
os.environ.update(AWS_NO_SIGN_REQUEST='YES', GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR')
B = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/'; O = sys.argv[1]
V = {'sion': (7.36, 46.232, '32/T/LS/2025/8/S2A_32TLS_20250808_1_L2A'), 'lausanne': (6.632, 46.508, '32/T/LS/2025/8/S2A_32TLS_20250808_1_L2A'), 'geneve_sat': (6.155, 46.212, '31/T/GM/2025/8/S2A_31TGM_20250808_0_L2A'),
     'fribourg': (7.158, 46.806, '32/T/LS/2025/8/S2A_32TLS_20250808_1_L2A'), 'neuchatel': (6.935, 46.985, '32/T/LT/2025/8/S2A_32TLT_20250808_0_L2A')}
def f(k):
    lo, la, p = V[k]; W, H = 1280, 1280
    with rasterio.open(B + p + '/TCI.tif') as d:
        x, y = transform('EPSG:4326', d.crs, [lo], [la]); r, c = d.index(x[0], y[0]); a = d.read(window=Window(c - W // 2, r - H // 2, W, H), boundless=True, fill_value=0)
    vide = (a.sum(0) == 0).mean(); a = a.transpose(1, 2, 0)[..., ::-1].astype('float32') / 255
    a = np.clip((a - .02) * 1.55, 0, 1) ** .82; g = a.mean(2, keepdims=True); a = np.clip(g + (a - g) * 1.18, 0, 1); a = cv2.resize(a, None, fx=1.7, fy=1.7, interpolation=cv2.INTER_LANCZOS4); a = np.clip(a + .7 * (a - cv2.GaussianBlur(a, (0, 0), 1.6)), 0, 1)
    cv2.imwrite(f'{O}/{k}.jpg', (a * 255).astype('uint8'), [1, 92]); return k, round(float(vide), 3)
print(list(ThreadPoolExecutor(5).map(f, V)))
