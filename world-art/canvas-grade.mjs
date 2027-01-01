export function canvasGrade(saturation=1,contrast=1){const q=x=>Math.round((Number.isFinite(x)?x:1)*200)/200;return `saturate(${q(saturation)}) contrast(${q(contrast)})`;}
