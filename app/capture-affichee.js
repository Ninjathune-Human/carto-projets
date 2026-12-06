/**
 * Capture d'une vue de la note quand la page est affichée. Une page masquée (onglet en arrière-plan,
 * fenêtre réduite) ne dessine plus la carte : sa vue manquerait (« Vue indisponible »). La capture attend
 * donc l'affichage, et recommence tant que la page a été masquée pendant qu'elle se faisait ; chaque
 * reprise attend l'affichage, il n'y a donc pas de boucle sans retour de l'utilisateur.
 * - capturer() : image ou null ;
 * - estMasquee() : la page est-elle masquée ;
 * - compteMasquages() : nombre de passages en arrière-plan depuis le chargement ;
 * - quandAffichee(signal) : se résout à l'affichage de la page (rejette si `signal` est interrompu).
 */
export async function capturerAffichee({ capturer, estMasquee, compteMasquages, quandAffichee, signal }) {
  for (;;) {
    if (estMasquee()) await quandAffichee(signal);
    const avant = compteMasquages();
    const image = await capturer();
    if (image || compteMasquages() === avant) return image;
  }
}
