import de from "./de.json";
import fr from "./fr.json";
import pl from "./pl.json";
import it from "./it.json";

export const resources = {
  en: { translation: {} },
  de: { translation: de },
  fr: { translation: fr },
  pl: { translation: pl },
  it: { translation: it },
} as const;
