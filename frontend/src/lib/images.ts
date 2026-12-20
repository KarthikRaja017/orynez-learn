// All imagery verified to load (HTTP 200) - Unsplash education photos.
// Original set verified 2026-12-09; additions verified 2026-12-16.
const u = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;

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
  desk: u("photo-1501504905252-473c47e087f8"),
  notes: u("photo-1434030216411-0b793f4b4173"),
  writing: u("photo-1488190211105-8b0e65b80b4e"),
  focus: u("photo-1456513080510-7bf3a84b82f8"),
  caps: u("photo-1523580494863-6f3031224c94"),
  teacher: u("photo-1546410531-bb4caa6b424d"),
  remote: u("photo-1588072432836-e10032774350"),
  kidsClass: u("photo-1577896851231-70ef18881754"),
  bookStack: u("photo-1497633762265-9d179a990aa6"),
  notebook: u("photo-1517842645767-c639042777db"),
  planning: u("photo-1454165804606-c3d57bc86b40"),
  analytics: u("photo-1460925895917-afdab827c52f"),
  library: u("photo-1524995997946-a1c2e315a42f"),
  whiteboard: u("photo-1553877522-43269d4ea984"),
};

export const COURSE_IMAGES = [
  IMAGES.coding,
  IMAGES.online,
  IMAGES.classroom,
  IMAGES.team,
  IMAGES.workshop,
  IMAGES.books,
  IMAGES.students,
  IMAGES.laptop,
  IMAGES.teacher,
  IMAGES.desk,
  IMAGES.focus,
  IMAGES.remote,
];

export function courseImage(seed: string | number): string {
  const s = String(seed);
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return COURSE_IMAGES[h % COURSE_IMAGES.length];
}
