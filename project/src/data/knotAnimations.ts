/**
 * Stylised, step-by-step line schematics for the interactive knot helper.
 * Every knot has one shape per instruction step (4 steps each), drawn in a
 * 320 × 210 viewBox with the hook eye around (222, 44).
 */

export type KnotId = 'palomar' | 'uni' | 'improved-clinch' | 'double-uni' | 'rapala-loop';

export type KnotLineTone = 'main' | 'tag' | 'loop';

export type KnotLine = {
  d: string;
  tone: KnotLineTone;
};

export type KnotShape = {
  lines: KnotLine[];
  /** Tip of the working (tag) end — animated between steps. */
  tip?: { x: number; y: number };
  /** Pulsing ring around the part of the knot that changes in this step. */
  highlight?: { x: number; y: number; r: number };
  /** Set to false only when the hook should not be drawn at all. */
  hook?: boolean;
};

export const knotHookPath = 'M222 52 L222 126 C222 150 198 158 188 140 C183 130 184 119 190 112';
export const knotHookEye = { x: 222, y: 44, r: 6 };
export const knotViewBox = { width: 320, height: 210 };

export const knotIds: KnotId[] = ['palomar', 'uni', 'improved-clinch', 'double-uni', 'rapala-loop'];

export function isKnotId(id: string): id is KnotId {
  return (knotIds as string[]).includes(id);
}

export const knotAnimations: Record<KnotId, KnotShape[]> = {
  /* ── Palomar: folded line through eye → overhand loop → over hook → tighten ── */
  palomar: [
    {
      lines: [
        { d: 'M24 116 L206 116 Q228 116 228 102 Q228 88 206 88 L24 88 Q8 88 8 102 Q8 116 24 116', tone: 'main' },
      ],
      tip: { x: 228, y: 102 },
    },
    {
      lines: [
        { d: 'M24 116 L206 116 Q228 116 228 102 Q228 88 206 88 L24 88 Q8 88 8 102 Q8 116 24 116', tone: 'main' },
        { d: 'M134 116 C114 78 168 62 164 90 C161 108 148 116 134 116', tone: 'loop' },
      ],
      tip: { x: 152, y: 74 },
      highlight: { x: 150, y: 96, r: 26 },
    },
    {
      lines: [
        { d: 'M24 104 L162 104', tone: 'main' },
        { d: 'M24 112 L148 112', tone: 'main' },
        { d: 'M146 96 C150 46 268 46 268 112 C268 176 176 180 156 132', tone: 'loop' },
      ],
      tip: { x: 156, y: 132 },
      highlight: { x: 236, y: 112, r: 30 },
    },
    {
      lines: [
        { d: 'M24 110 L196 110 Q214 110 214 122', tone: 'main' },
        { d: 'M196 100 C226 94 244 104 244 122 C244 140 220 146 202 136 C190 130 190 116 196 100', tone: 'loop' },
        { d: 'M244 122 L296 150', tone: 'tag' },
      ],
      tip: { x: 296, y: 150 },
      highlight: { x: 218, y: 120, r: 26 },
    },
  ],

  /* ── Uni: line through eye → wraps → moisten and pull tag → tighten ── */
  uni: [
    {
      lines: [
        { d: 'M12 140 L190 140 Q208 140 214 126 Q222 108 252 114 L300 128', tone: 'main' },
        { d: 'M120 140 C130 96 210 92 212 126', tone: 'loop' },
      ],
      tip: { x: 212, y: 126 },
      highlight: { x: 212, y: 126, r: 22 },
    },
    {
      lines: [
        { d: 'M12 140 L190 140 Q208 140 214 126 Q222 108 252 114 L300 128', tone: 'main' },
        { d: 'M150 130 C154 112 176 112 178 132', tone: 'loop' },
        { d: 'M162 130 C166 112 188 112 190 132', tone: 'loop' },
        { d: 'M174 130 C178 112 200 112 202 132', tone: 'loop' },
        { d: 'M186 130 C190 112 212 112 214 130', tone: 'loop' },
      ],
      tip: { x: 214, y: 130 },
      highlight: { x: 182, y: 124, r: 34 },
    },
    {
      lines: [
        { d: 'M12 140 L190 140 Q208 140 214 126 Q222 108 252 114', tone: 'main' },
        { d: 'M150 130 C154 112 176 112 178 132', tone: 'loop' },
        { d: 'M162 130 C166 112 188 112 190 132', tone: 'loop' },
        { d: 'M174 130 C178 112 200 112 202 132', tone: 'loop' },
        { d: 'M186 130 C190 112 212 112 214 130', tone: 'loop' },
        { d: 'M250 114 L304 92', tone: 'tag' },
      ],
      tip: { x: 304, y: 92 },
      highlight: { x: 182, y: 124, r: 30 },
    },
    {
      lines: [
        { d: 'M12 136 L200 136', tone: 'main' },
        { d: 'M198 126 C224 116 248 124 248 136 C248 150 222 154 200 144', tone: 'loop' },
        { d: 'M248 136 L300 116', tone: 'tag' },
      ],
      tip: { x: 300, y: 116 },
      highlight: { x: 222, y: 136, r: 24 },
    },
  ],

  /* ── Improved clinch: loop through eye → wraps → tag through loop → tighten ── */
  'improved-clinch': [
    {
      lines: [
        { d: 'M12 128 L214 128 Q232 128 232 112', tone: 'main' },
        { d: 'M112 128 C124 80 206 84 218 112', tone: 'loop' },
      ],
      tip: { x: 218, y: 112 },
      highlight: { x: 218, y: 112, r: 22 },
    },
    {
      lines: [
        { d: 'M12 128 L214 128 Q232 128 232 112', tone: 'main' },
        { d: 'M112 128 C124 80 206 84 218 112', tone: 'loop' },
        { d: 'M138 122 C136 102 160 100 164 124', tone: 'tag' },
        { d: 'M150 122 C148 102 172 100 176 124', tone: 'tag' },
        { d: 'M162 122 C160 102 184 100 188 124', tone: 'tag' },
        { d: 'M174 122 C172 102 196 100 200 124', tone: 'tag' },
      ],
      tip: { x: 200, y: 124 },
      highlight: { x: 168, y: 114, r: 34 },
    },
    {
      lines: [
        { d: 'M12 128 L214 128 Q232 128 232 112', tone: 'main' },
        { d: 'M112 128 C124 80 206 84 218 112', tone: 'loop' },
        { d: 'M150 122 C148 102 172 100 176 124', tone: 'tag' },
        { d: 'M162 122 C160 102 184 100 188 124', tone: 'tag' },
        { d: 'M174 122 C172 102 196 100 200 124', tone: 'tag' },
        { d: 'M150 104 C158 68 232 72 238 106 L272 98', tone: 'tag' },
      ],
      tip: { x: 272, y: 98 },
      highlight: { x: 238, y: 104, r: 24 },
    },
    {
      lines: [
        { d: 'M12 124 L194 124', tone: 'main' },
        { d: 'M190 114 C220 106 246 116 244 126 C242 140 214 144 192 134', tone: 'loop' },
        { d: 'M244 126 L298 150', tone: 'tag' },
      ],
      tip: { x: 298, y: 150 },
      highlight: { x: 216, y: 126, r: 26 },
    },
  ],

  /* ── Double uni: overlap lines → wrap first uni → wrap second uni → pull together ── */
  'double-uni': [
    {
      lines: [
        { d: 'M12 122 L308 122', tone: 'main' },
        { d: 'M12 154 L308 154', tone: 'tag' },
        { d: 'M96 154 C106 112 182 110 186 144', tone: 'loop' },
      ],
      tip: { x: 186, y: 144 },
      highlight: { x: 148, y: 150, r: 26 },
    },
    {
      lines: [
        { d: 'M12 122 L308 122', tone: 'main' },
        { d: 'M12 154 L308 154', tone: 'tag' },
        { d: 'M108 150 C112 132 134 132 136 152', tone: 'loop' },
        { d: 'M120 150 C124 132 146 132 148 152', tone: 'loop' },
        { d: 'M132 150 C136 132 158 132 160 152', tone: 'loop' },
      ],
      tip: { x: 160, y: 152 },
      highlight: { x: 138, y: 142, r: 32 },
    },
    {
      lines: [
        { d: 'M12 122 L308 122', tone: 'main' },
        { d: 'M12 154 L308 154', tone: 'tag' },
        { d: 'M108 150 C112 132 134 132 136 152', tone: 'loop' },
        { d: 'M120 150 C124 132 146 132 148 152', tone: 'loop' },
        { d: 'M132 150 C136 132 158 132 160 152', tone: 'loop' },
        { d: 'M196 122 C190 82 272 80 276 122', tone: 'loop' },
      ],
      tip: { x: 276, y: 122 },
      highlight: { x: 236, y: 112, r: 34 },
    },
    {
      lines: [
        { d: 'M12 108 L146 108', tone: 'main' },
        { d: 'M12 142 L146 142', tone: 'tag' },
        { d: 'M142 98 C172 88 196 98 194 114 C192 128 164 132 144 120', tone: 'loop' },
        { d: 'M142 132 C172 122 196 132 194 146 C192 160 164 164 144 152', tone: 'loop' },
        { d: 'M194 114 L308 100', tone: 'main' },
        { d: 'M194 146 L308 158', tone: 'tag' },
      ],
      tip: { x: 308, y: 158 },
      highlight: { x: 170, y: 130, r: 34 },
    },
  ],

  /* ── Rapala loop: loose overhand → tag through eye and loop → wraps → tighten with loop ── */
  'rapala-loop': [
    {
      lines: [
        { d: 'M12 128 L306 128', tone: 'main' },
        { d: 'M120 128 C130 80 212 82 218 120 C222 150 160 154 146 128', tone: 'loop' },
      ],
      tip: { x: 180, y: 86 },
      highlight: { x: 176, y: 126, r: 36 },
    },
    {
      lines: [
        { d: 'M12 128 L120 118', tone: 'main' },
        { d: 'M116 118 C126 74 210 80 214 118', tone: 'loop' },
        { d: 'M214 118 L286 96', tone: 'tag' },
      ],
      tip: { x: 286, y: 96 },
      highlight: { x: 214, y: 106, r: 24 },
    },
    {
      lines: [
        { d: 'M12 118 L118 118', tone: 'main' },
        { d: 'M116 118 C126 74 210 80 214 118 L282 102', tone: 'loop' },
        { d: 'M60 120 C58 102 82 100 86 124', tone: 'tag' },
        { d: 'M74 120 C72 102 96 100 100 124', tone: 'tag' },
        { d: 'M88 120 C86 102 110 100 114 124', tone: 'tag' },
      ],
      tip: { x: 282, y: 102 },
      highlight: { x: 88, y: 114, r: 32 },
    },
    {
      lines: [
        { d: 'M12 122 L152 122', tone: 'main' },
        { d: 'M148 114 C178 106 198 116 196 126 C194 138 166 142 148 132', tone: 'loop' },
        { d: 'M196 126 C224 100 268 104 272 132 C276 160 238 164 224 142', tone: 'tag' },
      ],
      tip: { x: 224, y: 142 },
      highlight: { x: 172, y: 126, r: 26 },
    },
  ],
};
