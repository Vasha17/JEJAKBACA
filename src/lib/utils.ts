import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function decodeHtml(text = "") {
  return new DOMParser().parseFromString(text, "text/html").documentElement.textContent ?? "";
}