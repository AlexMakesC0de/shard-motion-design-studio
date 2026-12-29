import { luminance } from "../cinetic/world";

/** Black or white, whichever reads better on the colour. */
export const inkOn = (color: string) => (luminance(color) > 0.55 ? "#0B0B0F" : "#FFFFFF");
