# Scenes

A complete `film.json`:

```json
{
  "brand": {
    "colors": { "bg": "#0B0B0F", "fg": "#FFFFFF", "accent": "#6E56CF", "muted": "#8A8A99" }
  },
  "transition": "dots",
  "scenes": [
    { "type": "focus", "lines": ["Making a film with AI", "is a guessing game"] },
    { "type": "highlight", "lines": ["Know the price", "before you press go"], "highlight": "the price" },
    { "type": "stack", "lines": ["Plan it", "Price it", "Film it"], "bar": "middle" },
    { "type": "logo", "wordmark": "Shard", "tagline": "Films from your coding agent" }
  ]
}
```

File paths are relative to `film.json`.

## The film

| Field | Meaning |
|---|---|
| `scenes` | The scenes in order. Required. |
| `transition` | `dots`, `circle` or `pixels`. Default `dots`. |
| `brand.colors` | `bg`, `fg`, `accent` and `muted`, as `#RRGGBB`. |
| `brand.fontFamily` | A font installed on this computer. The default is the system font. |

## Every scene

| Field | Meaning |
|---|---|
| `type` | One of the types below. Required. |
| `seconds` | 1 to 15. Leave it out and the scene lasts as long as its text needs. |
| `tone` | `accent` puts the scene on the accent colour, `plain` keeps the background colour. By default every second text scene is `accent`. |
| `transition` | How this scene arrives, when it differs from the film's. |

## Types

| Type | Use it for | Fields |
|---|---|---|
| `highlight` | A line with one phrase that matters | `lines`, `highlight` (words copied from one line), `mark` (`highlight` or `underline`) |
| `focus` | A calm opening or a pause | `lines`, `effect` (`blur` or `color`) |
| `stack` | Two or three big words | `lines` (one or two words each), `bar` (`first`, `middle` or `last`) |
| `numbers` | Real figures | `stats`: a list of `{ label, value, prefix, suffix, decimals, bar }`, where `bar` is 0 to 1. Optional `title` and `footnote` |
| `screens` | The real product | `steps`: a list of `{ image, caption }`. Optional `title` and `frameStyle` (`browser`, `phone` or `none`) |
| `logo` | The ending | `wordmark`. Optional `tagline`, `logo` (PNG, JPEG, WebP or SVG) and `background` (`gradient` or `solid`) |

## Shapes

`--ratio` takes `16:9` (the default), `9:16`, `1:1` or `4:5`. The same `film.json` works in all of them. Check the stills again after changing the shape.
