export type ArtworkCategory = "Illustrations";

export interface Artwork {
  src: string;
  title: string;
  category: ArtworkCategory;
  description?: string;
  date?: string;
}

export interface Animation {
  src: string;
  title: string;
  description?: string;
  category: string;
  type: "video" | "gif";
  thumbnail?: string;
  duration?: string;
}

export interface Product {
  title: string;
  description?: string;
  kofiUrl: string;
  price?: string;
  coverLabel: string;
  coverColor: string;
}

export interface Storyboard {
  src: string;
  title: string;
  description: string;
  category: string;
  date?: string;
}

// Add artwork files to public/assets/artwork, then add a row here.
export const artworks: Artwork[] = [
  { src: "/assets/artwork/Miku Art Study_20240916200201.png", title: "Miku 01", category: "Illustrations" },
  { src: "/assets/artwork/Miku_20240731195425.png", title: "Miku 02", category: "Illustrations" },
  { src: "/assets/artwork/Rukia.png", title: "Rukia", category: "Illustrations" },
  { src: "/assets/artwork/Marcille.png", title: "Marcille", category: "Illustrations" },
  { src: "/assets/artwork/Benedetta_20261121225331.png", title: "Benedetta", category: "Illustrations" },
  { src: "/assets/artwork/Castorice_20250413213130.png", title: "Castorice", category: "Illustrations" },
  { src: "/assets/artwork/Gwen_20241210135916.png", title: "Gwen", category: "Illustrations" },
  { src: "/assets/artwork/Himmel_20240911231515.png", title: "Himmel", category: "Illustrations" },
  { src: "/assets/artwork/Gojoat_20241127172709.png", title: "Gojo", category: "Illustrations" },
  { src: "/assets/artwork/Untitled60_20241219232626.png", title: "Ling And Zilong", category: "Illustrations" },
  { src: "/assets/artwork/Untitled58_20241212174211.png", title: "Alice", category: "Illustrations" },
  { src: "/assets/artwork/Fern_20240729155810.png", title: "Fern", category: "Illustrations" },
  { src: "/assets/artwork/Untitled165_20251222204839.png", title: "May And Torchic", category: "Illustrations" },
  { src: "/assets/artwork/Yor_20261011193558.png", title: "Yor", category: "Illustrations" },
  { src: "/assets/artwork/Untitled74_20250209171828.png", title: "Sunset", category: "Illustrations" },
  { src: "/assets/artwork/Untitled87_20250409193345.png", title: "Frieren 01", category: "Illustrations" },
  { src: "/assets/artwork/Hutao_20260628204835.png", title: "Hutao", category: "Illustrations" }
];

export const animations: Animation[] = [
  { src: "/animations/zhzhz_1776152880378.mp4", title: "Red vs Ash", category: "Animation", type: "video" },
  { src: "/animations/Reze.mp4", title: "Reze", category: "Animation", type: "video" },
  { src: "/animations/oxx_1779468370256.mp4", title: "Lucario vs Greninja", category: "Animation", type: "video" },
  { src: "/animations/jj_1769773248509.mp4", title: "Cry", category: "Animation", type: "video" },
  { src: "/animations/head.mp4", title: "Eye", category: "Animation", type: "video" },
  { src: "/animations/Face+Splashdi.mp4", title: "Face Splash", category: "Animation", type: "video" },
  { src: "/animations/dd_1766842864710.mp4", title: "Knight vs Hornet", category: "Animation", type: "video" },
  { src: "/animations/cb_1796351107770.mp4", title: "Medicham vs Blaziken", category: "Animation", type: "video" },
];

// Add storyboard or behind-the-scenes image files to public/storyboards,
// then register each file here.
export const storyboards: Storyboard[] = [];

// Prices were not supplied; visitors can check the current price on Ko-fi.
export const products: Product[] = [
  { title: "Gojo vs Sukuna", kofiUrl: "https://ko-fi.com/s/b3eb71abc6", coverLabel: "DROP 01", coverColor: "coral" },
  { title: "Yuji vs Yuta", kofiUrl: "https://ko-fi.com/s/859be3fe09", coverLabel: "DROP 02", coverColor: "lavender" },
  { title: "Exclusive Movieclips Pack", kofiUrl: "https://ko-fi.com/s/7e026be15b", coverLabel: "DROP 03", coverColor: "violet" },
  { title: "Zenitsu vs Kaigaku", kofiUrl: "https://ko-fi.com/s/ef50ddb463", coverLabel: "DROP 04", coverColor: "yellow" },
  { title: "KJ vs Jun", kofiUrl: "https://ko-fi.com/s/62756941c6", coverLabel: "DROP 05", coverColor: "pink" },
];
