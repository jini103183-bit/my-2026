// 배경 음악 (Kevin MacLeod, CC BY 3.0 — 출처 표시 필수). 파일은 public/bgm, 128kbps mp3로 줄인 것.
export type Track = { src: string; title: string; isrc: string };

/** 시작·질문 화면: 이 순서대로 나오고, 끝나면 처음부터 다시 */
export const QUESTION_TRACKS: readonly Track[] = [
  { src: "/bgm/1-jingle-bells-calm.mp3", title: "Jingle Bells (Calm)", isrc: "USUAN1100188" },
  { src: "/bgm/2-deck-the-halls.mp3", title: "Deck the Halls A", isrc: "USUAN1100263" },
  { src: "/bgm/3-silent-night.mp3", title: "Silent Night", isrc: "USUAN1100075" },
  { src: "/bgm/4-midnight-clear.mp3", title: "It Came Upon a Midnight Clear", isrc: "USUAN1100191" },
  { src: "/bgm/5-angels.mp3", title: "Angels We Have Heard on High", isrc: "USUAN1100329" },
];

/** 결과 화면: 이 곡만 반복 */
export const RESULT_TRACKS: readonly Track[] = [
  { src: "/bgm/6-we-wish-you.mp3", title: "We Wish you a Merry Christmas", isrc: "USUAN1100369" },
];
