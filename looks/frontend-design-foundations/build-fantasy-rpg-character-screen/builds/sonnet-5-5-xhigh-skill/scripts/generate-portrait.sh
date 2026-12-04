#!/usr/bin/env bash
# Generate one party-member portrait.
# Usage: scripts/generate-portrait.sh <slug> "<character description>"
# Needs OPENAI_API_KEY in the environment. The key is never printed or written.
set -euo pipefail

slug="${1:?slug required}"
description="${2:?character description required}"
root="$(cd "$(dirname "$0")/.." && pwd)"
out_dir="$root/assets"
raw="$(mktemp -t portrait-response.XXXXXX)"
trap 'rm -f "$raw"' EXIT

# One shared style sentence keeps the whole party reading as a single art direction.
style="Hand-painted high-fantasy Japanese RPG character key art. Full-body three-quarter standing pose, centered, entire figure from head to boots visible with clear space above the head and below the feet. Painterly brushwork, soft rim light from the upper left, muted deep-sea teal and aged-gold palette with ornate gold trim details. Plain dark midnight-teal misty backdrop with faint drifting motes of light, no ground props, no text, no logo, no watermark, no border."

prompt="$description $style"

body="$(jq -n --arg model "gpt-image-2.6-sunburst" --arg prompt "$prompt" \
  '{model: $model, prompt: $prompt, size: "1024x1536", n: 1}')"

http_code="$(curl -sS -o "$raw" -w '%{http_code}' \
  https://api.openai.com/v1/images/generations \
  -H "Authorization: Bearer ${OPENAI_API_KEY:?OPENAI_API_KEY is not set}" \
  -H "Content-Type: application/json" \
  -d "$body")"

if [ "$http_code" != "200" ]; then
  echo "Image request failed (HTTP $http_code):" >&2
  jq -r '.error.message // .' "$raw" >&2
  exit 1
fi

png="$out_dir/$slug.png"
jq -r '.data[0].b64_json' "$raw" | base64 --decode > "$png"
cwebp -quiet -q 88 "$png" -o "$out_dir/$slug.webp"
rm -f "$png"
echo "wrote assets/$slug.webp"
