// All imagery verified to load (HTTP 200) on 2026-12-09 — Unsplash education photos.
const u = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=70`;
export const IMAGES = {
  hero: u("photo-1522202176988-66273c2fd55f"),
  classroom: u("photo-1524178232363-1fb2b075b655"),
  online: u("photo-1516321318423-f06f85e504b3"),
  books: u("photo-1503676260728-1c00da094a0b"),
  coding: u("photo-1531482615713-2afd69097998"),
  team: u("photo-1552664730-d307ca884978"),
  workshop: u("photo-1517245386807-bb43f82c33c4"),
  graduation: u("photo-1571260899304-425eee4c7efc"),
  students: u("photo-1523240795612-9a054b0db644"),
  study: u("photo-1509062522246-3755977927d7"),
  laptop: u("photo-1519389950473-47ba0277781c"),
  mentor: u("photo-1544531585-9847b68c8c86"),
};
export const COURSE_IMAGES = [
  IMAGES.coding, IMAGES.online, IMAGES.classroom, IMAGES.team,
  IMAGES.workshop, IMAGES.books, IMAGES.students, IMAGES.laptop,
];
export function courseImage(seed: string | number): string {
  const s = String(seed);
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return COURSE_IMAGES[h % COURSE_IMAGES.length];
}
