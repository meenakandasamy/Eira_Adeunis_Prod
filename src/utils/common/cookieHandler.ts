import Cookies from 'js-cookie';

const COOKIE_PREFIX = 'session_part';
const CHUNK_SIZE = 1300;

export function SetSessionCookie(session: Session) {
  const json = JSON.stringify(session);
  const totalChunks = Math.ceil(json.length / CHUNK_SIZE);

  for (let i = 0; i < totalChunks; i++) {
    const chunk = json.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
    Cookies.set(`${COOKIE_PREFIX}${i + 1}`, chunk, { path: '/' });
  }

  // Store the number of parts for later retrieval
  Cookies.set(`${COOKIE_PREFIX}_count`, totalChunks.toString(), { path: '/' });
}

export function GetSessionCookie(): Session | null {
  const countStr = Cookies.get(`${COOKIE_PREFIX}_count`);
  if (!countStr) return null;

  const count = parseInt(countStr, 10);
  if (isNaN(count) || count <= 0) return null;

  let sessionStr = '';
  for (let i = 0; i < count; i++) {
    const part = Cookies.get(`${COOKIE_PREFIX}${i + 1}`) || '';
    sessionStr += part;
  }

  try {
    return JSON.parse(sessionStr) as Session;
  } catch (err) {
    console.error('Failed to parse session from cookie:', err);
    return null;
  }
}

export function DeleteSessionCookie() {
  const countStr = Cookies.get(`${COOKIE_PREFIX}_count`);
  if (!countStr) return;

  const count = parseInt(countStr, 10);
  if (!isNaN(count)) {
    for (let i = 0; i < count; i++) {
      Cookies.remove(`${COOKIE_PREFIX}${i + 1}`);
    }
  }

  Cookies.remove(`${COOKIE_PREFIX}_count`);
}
