// dialogue.js — the dialogue box: who speaks, what they say, and how the
// words wrap onto the parchment. Click (or Space) advances one line.

// The box sits high in the sky, under the title, so the porch, the chest,
// the workbench and Bram stay fully visible while someone is speaking.
export const DIALOGUE_BOX = { x: 60, y: 88, w: 700, h: 168 };

/** Open the box with a speaker and a line. */
export function openDialogue(state, speaker, text) {
  state.dialogue = { speaker, text };
}

/** Open the box with a narrator line (no speaker name). */
export function openNarration(state, text) {
  state.dialogue = { speaker: '', text };
}

/** Close the box. */
export function closeDialogue(state) {
  state.dialogue = null;
}

/** Wrap text to fit a width, using the canvas font already set. */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Paint the parchment box and its line. */
export function drawDialogueBox(ctx, dialogue) {
  const { x, y, w, h } = DIALOGUE_BOX;
  ctx.save();
  // Parchment with a dark rim.
  ctx.fillStyle = 'rgba(20, 22, 46, 0.92)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(242, 178, 92, 0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 7);
  ctx.stroke();

  let textY = y + 34;
  if (dialogue.speaker) {
    ctx.fillStyle = '#f2b25c';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(dialogue.speaker, x + 28, y + 36);
    textY = y + 66;
  }
  ctx.fillStyle = '#f5efdd';
  ctx.font = '21px Georgia, serif';
  const lines = wrapText(ctx, dialogue.text, w - 56);
  const lineHeight = 30;
  // Shrink the font a touch when a line runs long, so it always fits.
  const maxLines = Math.floor((y + h - 40 - textY) / lineHeight);
  let shown = lines;
  if (lines.length > maxLines) {
    ctx.font = '19px Georgia, serif';
    shown = wrapText(ctx, dialogue.text, w - 56).slice(0, maxLines);
  }
  shown.forEach((line, i) => {
    ctx.fillText(line, x + 28, textY + i * lineHeight);
  });

  // "Click to continue" hint, bottom right.
  ctx.fillStyle = '#c9973f';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue \u25bc', x + w - 20, y + h - 14);
  ctx.restore();
}
