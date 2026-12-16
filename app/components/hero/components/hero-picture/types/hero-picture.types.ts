export type HeroPictureProps = {
  src: string;
  alt: string;
  sizes: string;
  /** Media query where this hero is hidden; the browser loads a blank image there instead. */
  hiddenMedia: string;
  /** How the image fits its frame; defaults to `HERO_PICTURE_DEFAULT_CLASS_NAME` (cover). */
  className?: string;
};
