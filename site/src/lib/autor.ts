// The page about the author of an article. Only the operator has one ("Über mich" / "About me", one per language);
// another author has none, so the name stays plain text and the structured data give no address.
import { SITE } from '../site';
import { seitenPfad, type Sprache } from './sprache';

/** Path (without base) of the author's page in the given language, or undefined for anyone but the operator. */
export function autorPfad(autor: string, sprache: Sprache): string | undefined {
  return autor.trim() === SITE.betreiber.name ? seitenPfad('ueberMich', sprache) : undefined;
}
