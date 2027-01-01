// Fiches des PPR avalanches des communes de la Tinée et de la Vésubie (sous-couche 0 du service PPR), rédigées
// d'après les règlements publiés par la préfecture : reglements-avalanche-1.js et -2.js.
import { FICHES as F1 } from "./reglements-avalanche-1.js";
import { FICHES as F2 } from "./reglements-avalanche-2.js";

export const REGLEMENTS_AVALANCHE = [...F1, ...F2];
