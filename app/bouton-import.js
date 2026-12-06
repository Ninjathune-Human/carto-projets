export function boutonImport(wrap) {
  const btn = wrap.querySelector('.btn');
  const input = wrap.querySelector('input[type=file]');
  const svg = wrap.querySelector('.btn-import-membrane');
  const membrane = svg.querySelector('.membrane');
  const fichier = svg.querySelector('.fichier');
  const goutte = svg.querySelector('.goutte');
  const icone = btn.querySelector(':scope > svg');
  const calme = matchMedia('(prefers-reduced-motion: reduce)');

  const N = 96, MARGE = 64;          // points de la membrane, débord du dessin
  const K = 260, C = 14, T = 2600;   // ressort de rappel, amortissement, tension entre voisins
  const CV = 60;                     // amortissement entre voisins : supprime les vibrations en dents de scie
  const R = 14;                      // rayon du fichier
  const SORTIE = 1.6 * R;            // étirement maximal avant que la membrane lâche le fichier
  let W = 0, H = 0, pts = [];
  let P = null, cote = 'dehors', libre = 0, anim = null, dernierSurvol = 0, raf = 0, tPrec = 0;

  function mesurer() {
    if (!btn.offsetWidth || !btn.offsetHeight) return;   // bouton masqué (panneau replié) : la forme reste, sans NaN
    W = btn.offsetWidth; H = btn.offsetHeight;
    svg.setAttribute('viewBox', `${-MARGE} ${-MARGE} ${W + 2 * MARGE} ${H + 2 * MARGE}`);
    const r = H / 2, L = W - H, per = 2 * L + 2 * Math.PI * r;
    pts = Array.from({ length: N }, (_, i) => {
      let s = i / N * per, x, y, a;
      if (s < L) { x = r + s; y = 0; return { x, y, nx: 0, ny: -1, d: 0, v: 0 }; }
      if ((s -= L) < Math.PI * r) { a = -Math.PI / 2 + s / r; x = r + L + r * Math.cos(a); }
      else if ((s -= Math.PI * r) < L) { x = r + L - s; y = H; return { x, y, nx: 0, ny: 1, d: 0, v: 0 }; }
      else { s -= L; a = Math.PI / 2 + s / r; x = r + r * Math.cos(a); }
      return { x, y: r + r * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a), d: 0, v: 0 };
    });
    dessiner();
  }

  // Distance signée au contour de repos (négative à l'intérieur)
  const distance = (x, y) => { const r = H / 2, cx = Math.min(Math.max(x, r), W - r); return Math.hypot(x - cx, y - r) - r; };

  function pas(dt) {
    if (P) {
      const s = distance(P.x, P.y);
      const nouveau = s <= -R ? 'dedans' : s >= SORTIE ? 'dehors' : cote;
      if (nouveau !== cote) { cote = nouveau; libre = 0.3; if (anim && cote === 'dehors') anim.lache = anim.t; }
    }
    for (let i = 0; i < N; i++) {
      const p = pts[i], a = pts[(i + N - 1) % N], b = pts[(i + 1) % N];
      p.v += (-K * p.d - C * p.v + T * (a.d + b.d - 2 * p.d) + CV * (a.v + b.v - 2 * p.v)) * dt;
    }
    for (const p of pts) p.d += p.v * dt;
    libre -= dt;
    if (!P || libre > 0) return;
    for (const p of pts) {   // la membrane épouse le fichier sans le traverser
      const qx = p.x - P.x, qy = p.y - P.y, b = qx * p.nx + qy * p.ny;
      const disc = b * b - qx * qx - qy * qy + R * R;
      if (disc <= 0) continue;
      const bas = -b - Math.sqrt(disc), haut = -b + Math.sqrt(disc);
      if (p.d > bas && p.d < haut) { p.d = cote === 'dedans' ? haut : bas; p.v = 0; }
    }
  }

  function dessiner() {
    const q = pts.map(p => [p.x + p.nx * p.d, p.y + p.ny * p.d]);
    const f = n => n.toFixed(2);
    let d = `M${f(q[0][0])},${f(q[0][1])}`;
    for (let i = 0; i < N; i++) {
      const p0 = q[(i + N - 1) % N], p1 = q[i], p2 = q[(i + 1) % N], p3 = q[(i + 2) % N];
      d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
    }
    membrane.setAttribute('d', d + 'Z');
    if (anim) {
      fichier.setAttribute('transform', `translate(${f(P.x)} ${f(P.y)})`);
      const apres = anim.lache == null ? 0 : (anim.t - anim.lache) / 0.35;
      goutte.setAttribute('opacity', anim.lache == null ? 0 : 1);
      const emerge = (R - P.y) / R;   // invisible tant qu'il est sous le libellé, visible en entrant dans la bosse
      fichier.setAttribute('opacity', Math.max(0, Math.min(1, emerge, 1 - apres)));
    } else fichier.setAttribute('opacity', 0);
  }

  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

  function boucle(t) {
    const dt = Math.min((t - tPrec) / 1000, 1 / 30); tPrec = t;
    if (anim) {
      anim.t += dt;
      const u = Math.min(anim.t / anim.duree, 1);
      const kx = 1 - (1 - Math.min(u / 0.45, 1)) ** 3;   // se recentre sous le libellé (invisible), puis monte
      P = { x: anim.x + (W / 2 - anim.x) * kx, y: anim.y + (anim.yFin - anim.y) * easeInOut(u) };
      if (anim.t >= anim.duree) { anim = null; P = null; icone && (icone.style.opacity = ''); }
    } else if (P && performance.now() - dernierSurvol > 200) P = null;   // le glisser a quitté la page
    const n = Math.max(1, Math.ceil(dt * 240));   // sous-pas de 1/240 s au plus : intégration stable
    for (let i = 0; i < n; i++) pas(dt / n);
    dessiner();
    const agite = pts.some(p => Math.abs(p.d) > 0.02 || Math.abs(p.v) > 0.05);
    raf = (P || anim || agite) ? requestAnimationFrame(boucle) : 0;
  }
  function demarrer() { if (!raf) { tPrec = performance.now(); raf = requestAnimationFrame(boucle); } }

  function traverser(x, y) {   // le fichier traverse le bouton vers le haut
    if (calme.matches) return;
    anim = { t: 0, x, y, yFin: -SORTIE - 3 * R, duree: 0.9, lache: null };
    P = { x, y }; cote = distance(x, y) < 0 ? 'dedans' : 'dehors'; libre = 0;
    icone && (icone.style.opacity = 0);
    demarrer();
  }

  function centreIcone() {
    if (!icone) return { x: W / 2, y: H / 2 };
    const a = icone.getBoundingClientRect(), b = btn.getBoundingClientRect();
    return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 };
  }
  function livrer(liste) { wrap.dispatchEvent(new CustomEvent('fichiers', { detail: [...liste] })); }
  const inactif = () => btn.getAttribute('aria-disabled') === 'true';
  const local = e => { const r = btn.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

  btn.addEventListener('click', () => { if (!inactif()) input.click(); });
  input.addEventListener('change', () => {
    const liste = [...input.files]; input.value = '';
    if (!liste.length) return;
    const c = centreIcone(); traverser(c.x, c.y);
    livrer(liste);
  });

  // Ajouts pour l'app : neutralise le dépôt hors du bouton, annonce le survol d'un fichier (à chaque
  // dragenter : l'app déplie le panneau, ce qui ne change rien s'il l'est déjà). En capture : la carte ne
  // peut pas les court-circuiter en arrêtant la propagation.
  const porteFichiers = e => !!e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  const capture = { capture: true };
  document.addEventListener('dragenter', e => {
    // detail.etude : tous les éléments glissés sont des fichiers JSON (études), quand le navigateur le dit
    const elements = [...(e.dataTransfer?.items ?? [])];
    const etude = elements.length > 0 && elements.every(i => i.kind === 'file' && i.type === 'application/json');
    if (porteFichiers(e)) wrap.dispatchEvent(new CustomEvent('survol-fichier', { detail: { etude } }));
  }, capture);
  document.addEventListener('dragover', e => { if (porteFichiers(e)) e.preventDefault(); }, capture);
  document.addEventListener('drop', e => {
    if (!porteFichiers(e)) return;
    e.preventDefault();
    // Dépôt ailleurs que sur le bouton : rien n'est importé, l'app explique
    if (!btn.contains(e.target)) wrap.dispatchEvent(new CustomEvent('depot-hors-bouton', { detail: [...(e.dataTransfer.files ?? [])] }));
  }, capture);

  document.addEventListener('dragover', e => {
    if (inactif() || !e.dataTransfer || ![...e.dataTransfer.types].includes('Files') || anim) return;
    dernierSurvol = performance.now();
    if (calme.matches) { wrap.classList.toggle('depot-survol', distance(...Object.values(local(e))) < 0); return; }
    const p = local(e);
    if (!P) { cote = distance(p.x, p.y) < 0 ? 'dedans' : 'dehors'; libre = 0; }
    P = p; demarrer();
  });
  document.addEventListener('drop', () => wrap.classList.remove('depot-survol'));
  btn.addEventListener('dragover', e => { if (!inactif()) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
  btn.addEventListener('drop', e => {
    if (inactif()) return;
    e.preventDefault();
    const p = local(e);
    traverser(p.x, p.y);
    livrer(e.dataTransfer.files ?? []);   // un dépôt sans fichier émet quand même `fichiers` (detail: [])
  });

  new ResizeObserver(mesurer).observe(btn);
  mesurer();
  return { traverser: () => { const c = centreIcone(); traverser(c.x, c.y); } };
}
