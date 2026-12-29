# Pieces from Cinetic

These animation pieces come from the Remotion kit in [Cinetic](https://github.com/Leonxlnx/cinetic) by Leonxlnx, copied from commit `07e41b240ad41e3831732b2257e491882b6c4ef3`. They are under Cinetic's own MIT licence, in [LICENSE](LICENSE). Keep that file with them.

| Kind | Pieces |
|---|---|
| Text | `RiseLine`, `MarkPhrase`, `BlurSweep`, `GradientPass`, `BarStack` |
| Transitions | `DotReveal`, `GrowIris`, `PixelStair` |
| Backgrounds | `DotLattice`, `HairlineGrid`, `OrbitLines` |

The rest of `library/` and `motion.ts` is unchanged. Comments there that point to a catalogue or to `references/` mean files in Cinetic's repository.

These files differ from the original:

- `type.tsx` and `world.tsx` keep only the helpers these pieces use.
- `RiseLine.tsx` has a taller word mask, so fonts with deep descenders are not cut.
- `DotReveal.tsx` has a `mosaic` option. `false` keeps thin lines sharp during the transition.
- `fonts.ts` names system fonts, so a render needs no font download. Shard's templates pass the brand's font.

To add a piece, copy it from the same commit into the matching folder, add it to the table, and build a template on it in `../templates/`.
