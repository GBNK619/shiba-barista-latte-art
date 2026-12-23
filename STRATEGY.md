# Strategy — Shiba Barista Latte Art Sprint

## Read at thumbnail size first
Pairwise judging is fast, so the picture is built from three huge shapes:
an orange Shiba head center-left, a teal apron triangle below it, and an
oversized cream cup lower-right. The white milk stream is the diagonal that
connects paw, pitcher, and cup, so the action reads in one glance even
shrunk down.

## Prompt adherence, point by point
- **Shiba Inu:** orange coat, cream cheeks/muzzle/chest, tall triangular
  ears with pink inners, cream brow dots, and a curled cream-tipped tail
  spiralling on the left.
- **Barista:** teal apron with neck straps, waist band and paw-badge pocket,
  a small teal cap between the ears, and a red bowtie for service.
- **Pouring latte art:** one paw grips the handle of a tilted steel milk
  pitcher (gloss streak, visible milk surface, spout lip) and a single thin
  white stream lands in the cup with a ripple ring.
- **Latte art:** a bold cream heart on the brown coffee surface, flanked by
  rosetta leaves, perspective-squashed so it sits on the drink.
- **Focused:** eyes locked down-right on the pour, dipped inner lids, tongue
  tip of effort, blush, and one sweat drop — the humor is how seriously this
  dog takes one heart.

## Craft
Deterministic pixel painting in pure TypeScript: ellipse/ring/line/polygon
helpers with alpha blending, bold warm-brown outlines, soft side shading,
contact shadows, steam curls, sparkles, hanging lamps, an arched window,
shelf jars, and coffee beans on the wooden counter. No assets, no
randomness, no network, no text anywhere in the image. The PNG is encoded
from scratch (CRC32 + zlib deflate, 8-bit RGB) at exactly 1024x1024, well
under the 1 MiB cap, so every run produces the identical file.

Validated locally before submission.
