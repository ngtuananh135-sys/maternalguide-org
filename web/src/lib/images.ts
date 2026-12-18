import type { ImageMetadata } from 'astro';

/**
 * Photos live in `src/assets/images/` so Astro can resize and compress them.
 * Content keeps using short paths: `cover_image: "/images/topic-vaccines.jpg"`
 * resolves to `src/assets/images/topic-vaccines.jpg`.
 * Only SVG diagrams stay in `public/images/diagrams/`.
 */
const files = import.meta.glob<ImageMetadata>('../assets/images/**/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});

// A photo left in public/ would ship at full size, or be ignored. Stop the build instead.
const misplaced = Object.keys(import.meta.glob('/public/images/**/*.{jpg,jpeg,png,webp}'));
if (misplaced.length > 0) {
  throw new Error(`Move these photos from web/public/images/ to web/src/assets/images/: ${misplaced.join(', ')}`);
}

const photos = new Map(
  Object.entries(files).map(([file, meta]) => [file.replace('../assets', ''), meta]),
);

export function hasPhoto(path: string): boolean {
  return photos.has(path);
}

export function photo(path: string): ImageMetadata {
  const meta = photos.get(path);
  if (!meta) throw new Error(`Photo not found: ${path} (expected web/src/assets${path})`);
  return meta;
}
