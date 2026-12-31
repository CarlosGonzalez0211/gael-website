/**
 * Business details shared across sections.
 * PLACEHOLDERS — replace with Gael's real data before going live.
 */
export const site = {
  name: 'Gael Barraza',
  /** 52 + 10-digit number, no "1" after 52 and no "+". Used for wa.me links. PLACEHOLDER. */
  whatsapp: '520000000000',
  email: 'contacto@gaelbarraza.com',
  instagram: 'gaelbarraza.fit',
  city: 'Ciudad Juárez',
  /** The app's sign-up page. PLACEHOLDER behaviour: the prototype only simulates accounts. */
  loginUrl: '/login',
  /** Where "create your account" goes. */
  signupUrl: '/registro',
  /** Drop a real portrait at public/images/gael-portrait.jpg — <Portrait> falls back to a monogram until then. */
  portrait: '/images/gael-portrait.jpg',
  /** Second, in-session photo (PLACEHOLDER: drop at public/images/gael-training.jpg). Used by About via <Portrait src>. */
  portraitAlt: '/images/gael-training.jpg',
  /** Aviso de privacidad URL (LFPDPPP). PLACEHOLDER: empty until the page exists; Footer renders plain text while empty. */
  privacyUrl: '/privacidad',
} as const

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`
}
