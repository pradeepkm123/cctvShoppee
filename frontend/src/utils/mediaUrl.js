const FILE_HOST = 'https://cctvshoppee.onrender.com';

export const toAbsUrl = (u) => {
  if (!u) return '';
  let s = String(u).trim().replace(/\\/g, '/');
  if (/^https?:\/\//i.test(s)) return s;
  if (!s.toLowerCase().startsWith('uploads/')) {
    s = `uploads/${s.replace(/^\/+/, '')}`;
  }
  return `${FILE_HOST}/${s}`;
};
