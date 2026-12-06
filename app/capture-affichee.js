/**
 * Capture d'une vue de la note quand la page est affichée. Une page masquée (onglet en arrière-plan,
 * fenêtre réduite) ne dessine plus la carte : sa vue manquerait (« Vue indisponible »). La capture attend
 * donc l'affichage, et recommence une fois quand la page a été masquée pendant qu'elle se faisait.
 * - capturer() : image ou null ;
 * - estMasquee() : la page est-elle masquée ;
 * - compteMasquages() : nombre de passages en arrière-plan depuis le chargement ;
 * - quandAffichee(signal) : se résout à l'affichage de la page (rejette si `signal` est interrompu) ;
 * - attente(oui) : début et fin d'une attente d'affichage, pour le dire à l'écran.
 */
export async function capturerAffichee({ capturer, estMasquee, compteMasquages, quandAffichee, attente = () => {}, signal }) {
  let image = null;
  for (let essai = 0; essai < 2; essai++) {
    if (estMasquee()) {
      attente(true);
      await quandAffichee(signal);
      attente(false);
    }
    const avant = compteMasquages();
    image = await capturer();
    if (image || compteMasquages() === avant) return image;
  }
  return image;
}
