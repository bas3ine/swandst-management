const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** `next/image` does not prefix `basePath` onto string `src` values. */
export const asset = (path: string): string => `${BASE_PATH}${path}`;
