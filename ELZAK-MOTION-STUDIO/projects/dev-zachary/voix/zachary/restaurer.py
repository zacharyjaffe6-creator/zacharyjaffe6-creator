"""Restauration IA gratuite de la voix de Zachary (Resemble Enhance, modèle public, calcul local CPU) :
débruitage + « enhancer » qui reconstruit les aigus et le timbre perdus par le micro du téléphone.
Entrée : enregistrement_declic.wav (clics de salive déjà atténués, AVANT DeepFilterNet). Aucune prise originale modifiée.
Sorties : VOIX_zachary_restauree_<reglage>.wav (44,1 kHz)."""
import sys, torch, torchaudio, soundfile as sf
torch.jit.script = getattr(torch.jit, 'script', None) or (lambda f: f)
from resemble_enhance.enhancer.inference import enhance
x, sr = sf.read('enregistrement_declic.wav', dtype='float32'); x = x if x.ndim == 1 else x.mean(1)
w = torch.from_numpy(x)
for nom, lam, tau in [('naturel', 0.5, 0.5), ('propre', 0.9, 0.5)]:  # lambd = force du débruitage avant enhancer
    y, nsr = enhance(w, sr, 'cpu', nfe=64, solver='midpoint', lambd=lam, tau=tau)
    sf.write(f'VOIX_zachary_restauree_{nom}.wav', y.numpy(), nsr, subtype='PCM_24'); print('ok', nom, nsr, flush=True)
