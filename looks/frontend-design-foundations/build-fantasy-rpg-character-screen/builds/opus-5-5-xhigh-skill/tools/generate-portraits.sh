#!/usr/bin/env bash
# Generates the four party portraits with gpt-image-2.6-sunburst.
# Usage: tools/generate-portraits.sh <raw-json-dir> <art-output-dir>
set -euo pipefail

RAW_DIR="$1"
ART_DIR="$2"
mkdir -p "$RAW_DIR" "$ART_DIR"

STYLE="Painterly fantasy role-playing-game character portrait. Digital painting with visible brushwork, fine ink linework and soft cel shading, elegant slightly elongated proportions, high costume detail. Palette of deep ink blue, verdigris, aged brass and warm cream, with a pale cyan rim light from the right side. The figure is shown from the top of the head down to mid-thigh, centered, body turned three-quarters toward the right of the image, head in the upper quarter of the frame with clear space above it. Fully transparent background, no scenery, no floor, no frame, no border, no text, no watermark."

declare -a IDS=(rhosyn odo mireille tavi)
declare -a SUBJECTS=(
  "A woman in her late twenties, a sky-lancer of an airship fleet. Windswept ash-blonde hair in a long braid, lean athletic build, sharp determined eyes. Lacquered slate-blue lamellar armor with brass trim, a short mantle of layered grey-white feathers at the shoulders, holding a tall lance with a swept, wing-shaped steel head upright beside her."
  "A stocky man in his fifties, a clockwork engineer. Dark brown skin, short grey-flecked beard, wry half smile. Brass magnifying goggles pushed up on his forehead, rolled shirt sleeves, a heavy leather apron hung with small tools and gears, a compact clockwork crossbow resting on one shoulder."
  "A tall woman in her forties, a temple healer. Olive skin, black hair streaked with silver in a low knot, calm and kind expression. Layered cream and pale gold vestments embroidered with small sun motifs, holding a slender staff topped with a caged lantern that glows softly."
  "A slight young man around twenty, a fire scholar. Freckles, unruly copper-red hair, round wire spectacles, eager grin. An oversized charcoal scholar's coat with ember-orange lining, one hand holding open a floating book whose pages give off small sparks and embers."
)

for i in "${!IDS[@]}"; do
  id="${IDS[$i]}"
  prompt="${SUBJECTS[$i]} ${STYLE}"
  jq -n --arg prompt "$prompt" '{
    model: "gpt-image-2.6-sunburst",
    prompt: $prompt,
    size: "1024x1536",
    quality: "high",
    background: "transparent",
    output_format: "webp",
    output_compression: 88,
    n: 1
  }' > "$RAW_DIR/$id.request.json"

  curl -sS https://api.openai.com/v1/images/generations \
    -H "Authorization: Bearer $OPENAI_API_KEY" \
    -H "Content-Type: application/json" \
    --data-binary "@$RAW_DIR/$id.request.json" \
    -o "$RAW_DIR/$id.response.json" &
done
wait

for id in "${IDS[@]}"; do
  if jq -e '.data[0].b64_json' "$RAW_DIR/$id.response.json" > /dev/null 2>&1; then
    jq -r '.data[0].b64_json' "$RAW_DIR/$id.response.json" | base64 -d > "$ART_DIR/$id.webp"
    echo "ok   $id -> $ART_DIR/$id.webp"
  else
    echo "fail $id: $(jq -c '.error // .' "$RAW_DIR/$id.response.json" | head -c 400)"
  fi
done
