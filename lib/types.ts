export interface Variant {
  text: string;
  char_count: number;
}

export interface GenerateResponse {
  variants: Variant[];
  notes: string | null;
}

export interface GenerateRequest {
  uiElement: string;
  description: string;
  tone: string;
  maxChars: number;
  productContext: string;
  image: string | null;
}
