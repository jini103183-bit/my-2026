// 가짜 문구: 실제 질문은 사용자와 정한 뒤 교체 (docs/prd.md 8항)
// 문구는 docs/와이어프레임.html의 예시를 옮겼다. 서버에는 key만 저장한다(docs/erd.md).

export type Option = { key: string; label: string; talk: string };
export type OptionQuestion = { key: string; title: string; options: Option[] };

export const OPTION_QUESTIONS: OptionQuestion[] = [
  {
    key: "q1_moment",
    title: "올해 마음에 남은 순간은?",
    options: [
      { key: "alone_walk", label: "혼자 걷던 시간", talk: "'혼자 걷던 시간', 언제였는지 들려줄래?" },
      { key: "shared_meal", label: "함께 먹은 밥 한 끼", talk: "'함께 먹은 밥 한 끼', 누구랑 먹었어?" },
      { key: "unexpected_comfort", label: "예상 못 한 위로", talk: "그 위로는 누구에게서 받았어?" },
      { key: "finished_day", label: "무언가를 끝낸 날", talk: "무엇을 끝냈던 날이야?" },
      { key: "ordinary_day", label: "그냥 평범했던 하루", talk: "평범했던 그 하루가 왜 남았어?" },
    ],
  },
  {
    key: "q2_filled",
    title: "올해 나를 가장 많이 채운 것은?",
    options: [
      { key: "work", label: "일", talk: "일 중에 가장 기억나는 건 뭐야?" },
      { key: "people", label: "사람", talk: "올해 가장 많이 만난 사람은 누구야?" },
      { key: "hobby", label: "취미", talk: "올해 빠진 취미는 뭐였어?" },
      { key: "rest", label: "쉼", talk: "제일 잘 쉬었던 날은 언제야?" },
      { key: "worry", label: "고민", talk: "가장 오래 붙잡고 있던 고민은 뭐였어?" },
    ],
  },
  {
    key: "q3_recharge",
    title: "힘이 빠졌을 때 나를 다시 일으킨 것은?",
    options: [
      { key: "sleep", label: "잠과 휴식", talk: "푹 자고 나서 나아졌던 날 얘기해 줄래?" },
      { key: "food", label: "좋아하는 음식", talk: "그때 먹은 음식은 뭐였어?" },
      { key: "talk", label: "누군가와의 대화", talk: "그 대화는 누구랑 나눴어?" },
      { key: "walk", label: "혼자만의 산책", talk: "어디를 걸었어?" },
      { key: "endure", label: "그냥 버티기", talk: "버티는 동안 무슨 생각을 했어?" },
    ],
  },
  {
    key: "q4_quit",
    title: "올해 그만두기로 한 것은?",
    options: [
      { key: "comparing", label: "남과 비교하기", talk: "비교를 그만두게 된 계기가 있었어?" },
      { key: "overcommit", label: "무리한 약속", talk: "어떤 약속을 줄였어?" },
      { key: "procrastinate", label: "미루기", talk: "미루지 않게 된 일이 뭐야?" },
      { key: "late_night", label: "늦게 자기", talk: "일찍 자니까 뭐가 달라졌어?" },
      { key: "nothing_yet", label: "아직 없어요", talk: "내년엔 뭘 내려놓고 싶어?" },
    ],
  },
  {
    key: "q5_new_me",
    title: "올해 새로 알게 된 나는?",
    options: [
      { key: "stronger", label: "생각보다 단단하다", talk: "단단하다고 느낀 순간이 언제였어?" },
      { key: "alone_time", label: "혼자 있는 걸 좋아한다", talk: "혼자 있을 때 주로 뭘 해?" },
      { key: "people_person", label: "사람을 좋아한다", talk: "올해 새로 좋아하게 된 사람이 있어?" },
      { key: "cant_rest", label: "쉬는 법을 모른다", talk: "내년엔 어떻게 쉬어 보고 싶어?" },
      { key: "still_finding", label: "아직 찾는 중", talk: "요즘 어떤 나를 찾고 있어?" },
    ],
  },
  {
    key: "q6_kindness",
    title: "올해 고마웠던 배려는?",
    options: [
      { key: "waited", label: "말없이 기다려 준 것", talk: "누가 말없이 기다려 줬어?" },
      { key: "reached_out", label: "먼저 연락해 준 것", talk: "먼저 연락해 준 사람은 누구야?" },
      { key: "fed_me", label: "챙겨 준 밥 한 끼", talk: "그 밥은 누가 챙겨 줬어?" },
      { key: "honest_advice", label: "솔직한 조언", talk: "어떤 조언이 기억에 남아?" },
      { key: "stayed", label: "곁에 있어 준 것", talk: "곁에 있어 준 사람에게 하고 싶은 말 있어?" },
    ],
  },
  {
    key: "q7_next_year",
    title: "내년에 꼭 해보고 싶은 것은?",
    options: [
      { key: "learning", label: "새로운 배움", talk: "뭘 배워 보고 싶어?" },
      { key: "long_trip", label: "긴 여행", talk: "어디로 떠나고 싶어?" },
      { key: "health", label: "몸 돌보기", talk: "몸을 위해 하나만 바꾼다면 뭐야?" },
      { key: "more_people", label: "관계 넓히기", talk: "어떤 사람들을 만나 보고 싶어?" },
      { key: "keep_now", label: "지금을 지키기", talk: "꼭 지키고 싶은 지금은 뭐야?" },
    ],
  },
  {
    key: "q8_message",
    title: "내년에도 함께할 사람에게 하고 싶은 말은?",
    options: [
      { key: "thanks", label: "고마워", talk: "'고마워'라고 말하고 싶은 사람은 누구야?" },
      { key: "sorry", label: "미안해", talk: "'미안해'라고 말하고 싶은 사람은 누구야?" },
      { key: "see_more", label: "더 자주 보자", talk: "더 자주 보고 싶은 사람은 누구야?" },
      { key: "cheering", label: "늘 응원해", talk: "누구를 응원하고 싶어?" },
      { key: "stay", label: "그대로 있어 줘", talk: "그대로 있어 줬으면 하는 사람은 누구야?" },
    ],
  },
];
