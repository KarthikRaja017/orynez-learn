/**
 * Brand constants for Orynez Learn.
 *
 * The supplied logo artwork (purple mark + white "Orynez" + violet "Learn",
 * transparent background) is stored untouched at
 * /brand_assets/orynez-learn-logo.png and is never recoloured. Because the
 * "Orynez" wordmark is white, the full artwork is only shown on a deep
 * violet panel (see FullLogo in components/layout.tsx); light surfaces use
 * the extracted purple mark (/brand_assets/orynez-mark.png, exact pixels
 * cropped from the supplied artwork) beside a live-text wordmark.
 */
export const ORYNEZ_LEARN_LOGO = "/brand_assets/orynez-learn-logo.png";
export const ORYNEZ_MARK = "/brand_assets/orynez-mark.png";
/** Glossy 3D render of the Orynez Learn mark (used on /login only). */
export const ORYNEZ_LEARN_MARK_3D = "/brand_assets/orynez-learn-mark-3d.png";

/**
 * Parent-company website. The Orynez website and Orynez Learn are one
 * project now, so this defaults to the internal home page ("/").
 * Override per deployment with NEXT_PUBLIC_ORYNEZ_WEBSITE_URL.
 */
export const ORYNEZ_WEBSITE_URL =
  process.env.NEXT_PUBLIC_ORYNEZ_WEBSITE_URL || "/";
