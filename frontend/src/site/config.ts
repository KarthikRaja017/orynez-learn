/**
 * Website → Learn app links. Website and Learn are one project, so Login
 * defaults to the internal /login route. Set NEXT_PUBLIC_LEARN_APP_URL only
 * if the Learn app is ever deployed on a separate origin
 * (e.g. https://learn.orynez.com) - CTAs then point at `${url}/login`.
 */
const LEARN_APP_URL = process.env.NEXT_PUBLIC_LEARN_APP_URL?.replace(/\/$/, "");

export const LEARN_LOGIN_URL = LEARN_APP_URL ? `${LEARN_APP_URL}/login` : "/login";
