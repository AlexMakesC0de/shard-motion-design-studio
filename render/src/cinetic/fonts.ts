// Replaces Cinetic's fonts.ts, which loads web fonts from npm. Shard's templates always pass the brand's own font.
const system = "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'Segoe UI', Arial, sans-serif";

export const fonts = { inter: system, geist: system, mono: 'ui-monospace, Consolas, monospace', serif: 'Georgia, serif', hand: 'cursive' } as const;
