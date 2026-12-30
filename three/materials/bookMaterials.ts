import * as THREE from "three";
import type { Book } from "@/types/book";
import { getPagesTexture, getTexture } from "./textures";

/**
 * Shared, reused materials. Each book owns one cover, spine and back material
 * that every 3D representation of that book (gallery, floating shelf,
 * architectural library) shares, keeping texture uploads and draw-state
 * changes to a minimum.
 */

export type BookMaterialSet = {
  cover: THREE.MeshStandardMaterial;
  spine: THREE.MeshStandardMaterial;
  back: THREE.MeshStandardMaterial;
  board: THREE.MeshStandardMaterial;
};

const sets = new Map<string, BookMaterialSet>();
let pagesMaterial: THREE.MeshStandardMaterial | null = null;
let innerMaterial: THREE.MeshStandardMaterial | null = null;

export const getPagesMaterial = () =>
  (pagesMaterial ??= new THREE.MeshStandardMaterial({
    map: getPagesTexture(),
    color: "#ffffff",
    roughness: 0.92,
    metalness: 0,
  }));

export const getInnerMaterial = () =>
  (innerMaterial ??= new THREE.MeshStandardMaterial({ color: "#F4EFE4", roughness: 0.9 }));

export const getBookMaterials = (book: Book): BookMaterialSet => {
  const existing = sets.get(book.id);
  if (existing) return existing;

  const coverFinish = { roughness: 0.42, metalness: 0.0 };
  const set: BookMaterialSet = {
    cover: new THREE.MeshStandardMaterial({ map: getTexture(book.coverImage), ...coverFinish }),
    spine: new THREE.MeshStandardMaterial({ map: getTexture(book.spineImage), ...coverFinish }),
    back: new THREE.MeshStandardMaterial({ color: book.spineColor, ...coverFinish }),
    board: new THREE.MeshStandardMaterial({ color: book.spineColor, roughness: 0.55 }),
  };
  sets.set(book.id, set);
  return set;
};

/** Back-cover artwork is non-essential, so it only loads when first needed. */
export const ensureBackCover = (book: Book) => {
  const set = getBookMaterials(book);
  if (!set.back.map) {
    set.back.map = getTexture(book.backCoverImage, true);
    set.back.color.set("#ffffff");
    set.back.needsUpdate = true;
  }
  return set.back;
};

/** Spine-out book on a shelf: box faces [+x, -x, +y, -y, +z, -z]. */
export const shelfBookMaterials = (book: Book) => {
  const set = getBookMaterials(book);
  const pages = getPagesMaterial();
  return [set.cover, set.board, pages, pages, set.spine, pages];
};

/** Preload the essential images (spines and front covers) through the loading manager. */
export const preloadBookTextures = (list: Book[]) => {
  list.forEach((book) => getBookMaterials(book));
};
