export interface PageSEOConfig {
  title: string;
  description: string;
  path: string;
  keywords?: readonly string[];
  image?: string;
  noIndex?: boolean;
}
