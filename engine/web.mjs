// 브라우저용 묶음(web/saju.js)의 입구: window.Saju.computeSaju, window.Saju.computeCouple, computeFamily, computePet
export * from './saju.mjs';
export { yearWords, YEAR_WORDS } from './words.mjs';
export { ASKS, askAnswer } from './ask.mjs';
export { computeCouple } from './couple.mjs';
export { computeFamily, isUnder14, ROLES, MAX_MEMBERS } from './family.mjs';
export { computePet, PET_TYPES, SPECIES } from './pet.mjs';
