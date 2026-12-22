/**
 * O que a versão publicada de cada app NÃO faz, conferido no código dos apps em 22/12/2026. Quando um app ganhar o
 * recurso, tire-o daqui junto com a mudança do texto.
 */
const ABSENT = {
  weight: [/lembrete|reminder/i, /tendência sem|trend without/i, /data para chegar|date to (reach|get)|target date/i, /gestante|pregnan/i],
  bodyfat: [/relatório|report|\bpdf\b/i],
  bmi: [/perfi(l|s)|profile/i, /curva|curve|growth chart/i, /histórico|history/i, /backup/i],
  bmr: [/histórico|history/i, /perfi(l|s)|profile/i, /backup/i],
  lean: [/relatório|report|\bpdf\b/i],
  contagem: [/widget/i],
  led: [/backup/i],
  sleep: [/backup/i, /cura|insônia|insomnia|\bheal/i],
};

export const falseClaims = (id, text) => (ABSENT[id] ?? []).flatMap((claim) => text.match(claim)?.[0] ?? []);
