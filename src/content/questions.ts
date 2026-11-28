// 가짜 문구: 질문·단어·코멘트 문장은 사용자가 나중에 한 번에 고친다 (docs/질문_초안.md).
// 서버에는 질문 번호(key)와 선택지 번호(choice key)만 저장한다 (docs/erd.md).
// 선택지 번호(c01~)는 자리 번호다. 실제 사용이 시작된 뒤에는 순서를 바꾸지 말고, 새 선택지는 새 번호로 덧붙인다.

export type Part = "year" | "next";
export type Choice = { key: string; label: string; comment?: string };
export type Question = {
  key: string;
  part: Part;
  kind: "word" | "option";
  title: string;
  promptLabel: string;
  choices: Choice[];
  commentTemplate?: string;
  talk: string;
};

export const CHAPTERS: Record<Part, { label: string; title: string; desc: string }> = {
  year: { label: "첫 번째 장", title: "올해의 나", desc: "지나온 한 해를 천천히 돌아봐요" },
  next: { label: "두 번째 장", title: "내년의 나", desc: "다가올 한 해를 그려 봐요" },
};

export const QUESTIONS: Question[] = [
  {
    "key": "y01_weather",
    "part": "year",
    "kind": "word",
    "title": "날씨로 말하면?",
    "promptLabel": "올해를 날씨로 말하면",
    "choices": [
      {
        "key": "c01",
        "label": "첫눈"
      },
      {
        "key": "c02",
        "label": "소나기"
      },
      {
        "key": "c03",
        "label": "짙은 안개"
      },
      {
        "key": "c04",
        "label": "늦여름 햇빛"
      },
      {
        "key": "c05",
        "label": "환절기 바람"
      },
      {
        "key": "c06",
        "label": "한파"
      },
      {
        "key": "c07",
        "label": "무지개"
      },
      {
        "key": "c08",
        "label": "열대야"
      },
      {
        "key": "c09",
        "label": "봄비"
      },
      {
        "key": "c10",
        "label": "맑은 겨울 아침"
      },
      {
        "key": "c11",
        "label": "오래된 장마"
      },
      {
        "key": "c12",
        "label": "태풍 전야"
      }
    ],
    "talk": "그 날씨, 언제가 제일 기억나?",
    "commentTemplate": "올해를 {단어}(으)로 기억하는 너는, 날씨만큼 여러 얼굴의 한 해를 지나왔어."
  },
  {
    "key": "y02_words",
    "part": "year",
    "kind": "option",
    "title": "가장 많이 한 말은?",
    "promptLabel": "올해 가장 많이 한 말",
    "choices": [
      {
        "key": "c01",
        "label": "괜찮아",
        "comment": "남에게 괜찮다고 말한 만큼, 이제 너에게도 들려주자."
      },
      {
        "key": "c02",
        "label": "일단 해보자",
        "comment": "일단 해 본 덕분에 올해의 이야기가 많아졌어."
      },
      {
        "key": "c03",
        "label": "피곤해",
        "comment": "피곤하다는 건 그만큼 애썼다는 뜻이야."
      },
      {
        "key": "c04",
        "label": "고마워",
        "comment": "고맙다는 말이 입에 붙은 해였다니, 좋은 사람들 곁에 있었구나."
      },
      {
        "key": "c05",
        "label": "나중에",
        "comment": "미뤄 둔 '나중에' 중 하나는 내년의 '지금'이 되길."
      },
      {
        "key": "c06",
        "label": "어떡하지",
        "comment": "어떡하지 하면서도 결국 어떻게든 해냈잖아."
      },
      {
        "key": "c07",
        "label": "좋다",
        "comment": "좋다는 말을 많이 한 해는, 좋은 해였던 거야."
      }
    ],
    "talk": "그 말, 주로 누구한테 했어?"
  },
  {
    "key": "y03_support",
    "part": "year",
    "kind": "word",
    "title": "나를 버티게 한 것은?",
    "promptLabel": "올해 나를 버티게 한 것",
    "choices": [
      {
        "key": "c01",
        "label": "새벽 산책"
      },
      {
        "key": "c02",
        "label": "단골집"
      },
      {
        "key": "c03",
        "label": "플레이리스트"
      },
      {
        "key": "c04",
        "label": "낮잠"
      },
      {
        "key": "c05",
        "label": "따뜻한 국물"
      },
      {
        "key": "c06",
        "label": "단톡방"
      },
      {
        "key": "c07",
        "label": "일기장"
      },
      {
        "key": "c08",
        "label": "낡은 운동화"
      },
      {
        "key": "c09",
        "label": "동네 카페"
      },
      {
        "key": "c10",
        "label": "고양이 영상"
      },
      {
        "key": "c11",
        "label": "퇴근길 노을"
      },
      {
        "key": "c12",
        "label": "주말 늦잠"
      }
    ],
    "talk": "그중에 제일 힘이 됐던 건 뭐야?",
    "commentTemplate": "흔들릴 때마다 {단어}이(가) 너를 붙잡아 줬구나."
  },
  {
    "key": "y04_myself",
    "part": "year",
    "kind": "option",
    "title": "가장 나다웠던 순간은?",
    "promptLabel": "올해 가장 나다웠던 순간",
    "choices": [
      {
        "key": "c01",
        "label": "혼자 결정했을 때",
        "comment": "스스로 고른 길 위에서 네가 가장 너다웠어."
      },
      {
        "key": "c02",
        "label": "누군가를 도왔을 때",
        "comment": "남을 도울 때 빛나는 사람이구나, 너는."
      },
      {
        "key": "c03",
        "label": "좋아하는 걸 할 때",
        "comment": "좋아하는 걸 아는 사람은 쉽게 길을 잃지 않아."
      },
      {
        "key": "c04",
        "label": "솔직하게 말했을 때",
        "comment": "솔직함은 너를 지키는 방법이었어."
      },
      {
        "key": "c05",
        "label": "아무것도 안 할 때",
        "comment": "쉬는 법을 아는 것도 너의 힘이야."
      },
      {
        "key": "c06",
        "label": "끝까지 해냈을 때",
        "comment": "끝까지 가 본 사람만 아는 기분을 알게 됐네."
      }
    ],
    "talk": "그 순간, 무슨 일이 있었어?"
  },
  {
    "key": "y05_scene",
    "part": "year",
    "kind": "word",
    "title": "마음에 오래 남은 장면은?",
    "promptLabel": "올해 마음에 오래 남은 장면",
    "choices": [
      {
        "key": "c01",
        "label": "막차 창밖"
      },
      {
        "key": "c02",
        "label": "생일 촛불"
      },
      {
        "key": "c03",
        "label": "비 오는 정류장"
      },
      {
        "key": "c04",
        "label": "처음 간 도시의 골목"
      },
      {
        "key": "c05",
        "label": "병원 대기실"
      },
      {
        "key": "c06",
        "label": "축하 박수"
      },
      {
        "key": "c07",
        "label": "이삿날 빈 방"
      },
      {
        "key": "c08",
        "label": "늦은 밤 통화"
      },
      {
        "key": "c09",
        "label": "공항 출국장"
      },
      {
        "key": "c10",
        "label": "운동장 노을"
      },
      {
        "key": "c11",
        "label": "졸업식 꽃다발"
      },
      {
        "key": "c12",
        "label": "편의점 앞 벤치"
      }
    ],
    "talk": "그 장면, 무슨 일이 있었어?",
    "commentTemplate": "{단어}, 그 장면을 오래 품고 있는 걸 보니 마음이 많이 움직였던 해야."
  },
  {
    "key": "y06_tired",
    "part": "year",
    "kind": "option",
    "title": "나를 가장 지치게 한 것은?",
    "promptLabel": "올해 나를 가장 지치게 한 것",
    "choices": [
      {
        "key": "c01",
        "label": "일",
        "comment": "일이 무거웠던 만큼, 내년엔 일 밖의 너도 챙기자."
      },
      {
        "key": "c02",
        "label": "관계",
        "comment": "사람 때문에 지친 건 그만큼 마음을 썼다는 거야."
      },
      {
        "key": "c03",
        "label": "돈",
        "comment": "숫자에 마음이 흔들린 날들도 잘 지나왔어."
      },
      {
        "key": "c04",
        "label": "건강",
        "comment": "몸이 보낸 신호를 들은 해. 내년엔 더 다정하게 대하자."
      },
      {
        "key": "c05",
        "label": "나 자신",
        "comment": "너에게 제일 엄격했던 사람이 너였을지도 몰라."
      },
      {
        "key": "c06",
        "label": "막연한 불안",
        "comment": "이름 없는 불안 속에서도 하루하루를 살아냈어."
      },
      {
        "key": "c07",
        "label": "딱히 없었어",
        "comment": "지치지 않고 지나온 해라니, 정말 다행이야."
      }
    ],
    "talk": "지칠 때 누가 옆에 있었어?"
  },
  {
    "key": "y07_newme",
    "part": "year",
    "kind": "word",
    "title": "새로 알게 된 내 모습은?",
    "promptLabel": "올해 새로 알게 된 내 모습",
    "choices": [
      {
        "key": "c01",
        "label": "의외의 단단함"
      },
      {
        "key": "c02",
        "label": "숨은 다정함"
      },
      {
        "key": "c03",
        "label": "낯가림"
      },
      {
        "key": "c04",
        "label": "고집"
      },
      {
        "key": "c05",
        "label": "겁"
      },
      {
        "key": "c06",
        "label": "꼼꼼함"
      },
      {
        "key": "c07",
        "label": "즉흥성"
      },
      {
        "key": "c08",
        "label": "혼자 노는 힘"
      },
      {
        "key": "c09",
        "label": "잦은 눈물"
      },
      {
        "key": "c10",
        "label": "많은 웃음"
      },
      {
        "key": "c11",
        "label": "예민함"
      },
      {
        "key": "c12",
        "label": "끈기"
      }
    ],
    "talk": "그걸 언제 알게 됐어?",
    "commentTemplate": "올해 너는 너의 {단어}을(를) 새로 만났어. 낯설어도 그것도 너야."
  },
  {
    "key": "y08_quit",
    "part": "year",
    "kind": "option",
    "title": "그만두기로 한 것은?",
    "promptLabel": "올해 그만두기로 한 것",
    "choices": [
      {
        "key": "c01",
        "label": "남과 비교하기",
        "comment": "비교를 내려놓은 자리에 네 속도가 생겼어."
      },
      {
        "key": "c02",
        "label": "무리한 약속",
        "comment": "거절할 줄 알게 된 건 어른이 됐다는 증거야."
      },
      {
        "key": "c03",
        "label": "미루기",
        "comment": "미루지 않기로 한 마음, 그것부터 이미 시작이야."
      },
      {
        "key": "c04",
        "label": "밤새우기",
        "comment": "잠을 지키기로 한 너, 아주 잘한 선택이야."
      },
      {
        "key": "c05",
        "label": "참기만 하기",
        "comment": "이제 참지 말고 말해도 돼."
      },
      {
        "key": "c06",
        "label": "혼자 다 하기",
        "comment": "기대도 된다는 걸 알게 된 해."
      },
      {
        "key": "c07",
        "label": "아직 없어",
        "comment": "그만둘 게 없다는 것도, 지금이 괜찮다는 뜻일 수 있어."
      }
    ],
    "talk": "그만두니까 뭐가 달라졌어?"
  },
  {
    "key": "y09_temp",
    "part": "year",
    "kind": "word",
    "title": "지금 내 마음의 온도는?",
    "promptLabel": "지금 내 마음의 온도",
    "choices": [
      {
        "key": "c01",
        "label": "미지근함"
      },
      {
        "key": "c02",
        "label": "뜨끈함"
      },
      {
        "key": "c03",
        "label": "서늘함"
      },
      {
        "key": "c04",
        "label": "포근함"
      },
      {
        "key": "c05",
        "label": "얼얼함"
      },
      {
        "key": "c06",
        "label": "차분함"
      },
      {
        "key": "c07",
        "label": "들뜸"
      },
      {
        "key": "c08",
        "label": "텅 빔"
      },
      {
        "key": "c09",
        "label": "꽉 참"
      },
      {
        "key": "c10",
        "label": "몽글몽글"
      },
      {
        "key": "c11",
        "label": "따끔함"
      },
      {
        "key": "c12",
        "label": "노곤함"
      }
    ],
    "talk": "왜 그 온도인 것 같아?",
    "commentTemplate": "지금 마음의 온도는 {단어}. 그 온도 그대로 괜찮아."
  },
  {
    "key": "y10_sentence",
    "part": "year",
    "kind": "option",
    "title": "한 문장으로 끝낸다면?",
    "promptLabel": "올해를 한 문장으로",
    "choices": [
      {
        "key": "c01",
        "label": "그래도 잘 버텼다",
        "comment": "버텨 낸 한 해, 그 자체로 충분히 멋져."
      },
      {
        "key": "c02",
        "label": "생각보다 많이 웃었다",
        "comment": "웃음이 많았던 해는 오래 기억에 남아."
      },
      {
        "key": "c03",
        "label": "많이 배웠다",
        "comment": "배운 만큼 내년의 네가 단단해질 거야."
      },
      {
        "key": "c04",
        "label": "조금 지쳤다",
        "comment": "지친 채로도 여기까지 왔어. 이제 좀 쉬자."
      },
      {
        "key": "c05",
        "label": "사랑이 많았다",
        "comment": "사랑을 주고받은 해. 그게 제일 큰 일이야."
      },
      {
        "key": "c06",
        "label": "아직 정리 중이다",
        "comment": "정리되지 않은 채로 넘어가도 괜찮아."
      }
    ],
    "talk": "그 문장, 언제 제일 실감났어?"
  },
  {
    "key": "n11_bag",
    "part": "next",
    "kind": "word",
    "title": "가방에 꼭 넣고 싶은 것은?",
    "promptLabel": "내년 가방에 꼭 넣고 싶은 것",
    "choices": [
      {
        "key": "c01",
        "label": "여권"
      },
      {
        "key": "c02",
        "label": "운동화"
      },
      {
        "key": "c03",
        "label": "필름 카메라"
      },
      {
        "key": "c04",
        "label": "새 다이어리"
      },
      {
        "key": "c05",
        "label": "용기 한 줌"
      },
      {
        "key": "c06",
        "label": "빈 시간"
      },
      {
        "key": "c07",
        "label": "좋은 책"
      },
      {
        "key": "c08",
        "label": "텀블러"
      },
      {
        "key": "c09",
        "label": "이어폰"
      },
      {
        "key": "c10",
        "label": "비상금"
      },
      {
        "key": "c11",
        "label": "작은 간식"
      },
      {
        "key": "c12",
        "label": "종이 지도"
      }
    ],
    "talk": "그걸 들고 어디 가고 싶어?",
    "commentTemplate": "내년 가방에는 {단어}을(를) 챙기자. 무거우면 하나쯤은 덜어도 돼."
  },
  {
    "key": "n12_try",
    "part": "next",
    "kind": "option",
    "title": "꼭 해 보고 싶은 것은?",
    "promptLabel": "내년에 꼭 해 보고 싶은 것",
    "choices": [
      {
        "key": "c01",
        "label": "긴 여행",
        "comment": "내년엔 멀리 떠나 보자. 돌아올 곳이 있으니까."
      },
      {
        "key": "c02",
        "label": "새로운 배움",
        "comment": "배우고 싶은 마음이 있다는 건 아직 궁금한 게 많다는 거야."
      },
      {
        "key": "c03",
        "label": "몸 돌보기",
        "comment": "몸을 돌보는 건 내년의 나를 미리 아끼는 일이야."
      },
      {
        "key": "c04",
        "label": "새로운 도전",
        "comment": "겁나도 해 보자. 올해의 네가 응원하고 있어."
      },
      {
        "key": "c05",
        "label": "사람 만나기",
        "comment": "새로운 사람이 새로운 너를 보여 줄 거야."
      },
      {
        "key": "c06",
        "label": "지금을 지키기",
        "comment": "지키고 싶은 지금이 있다는 건 큰 행운이야."
      },
      {
        "key": "c07",
        "label": "나만의 프로젝트",
        "comment": "너만 만들 수 있는 걸 만들어 보자."
      }
    ],
    "talk": "구체적으로 뭘 생각하고 있어?"
  },
  {
    "key": "n13_place",
    "part": "next",
    "kind": "word",
    "title": "자주 가고 싶은 곳은?",
    "promptLabel": "내년에 자주 가고 싶은 곳",
    "choices": [
      {
        "key": "c01",
        "label": "바다"
      },
      {
        "key": "c02",
        "label": "동네 도서관"
      },
      {
        "key": "c03",
        "label": "처음 가는 도시"
      },
      {
        "key": "c04",
        "label": "본가"
      },
      {
        "key": "c05",
        "label": "산"
      },
      {
        "key": "c06",
        "label": "단골 카페"
      },
      {
        "key": "c07",
        "label": "공연장"
      },
      {
        "key": "c08",
        "label": "시장"
      },
      {
        "key": "c09",
        "label": "캠핑장"
      },
      {
        "key": "c10",
        "label": "온천"
      },
      {
        "key": "c11",
        "label": "미술관"
      },
      {
        "key": "c12",
        "label": "친구네 집"
      }
    ],
    "talk": "거기서 뭐 하고 싶어?",
    "commentTemplate": "내년엔 {단어}에 자주 가 보자. 좋아하는 곳이 있다는 건 돌아갈 곳이 있다는 거야."
  },
  {
    "key": "n14_time",
    "part": "next",
    "kind": "option",
    "title": "시간을 어디에 더 쓰고 싶어?",
    "promptLabel": "내년에 시간을 더 쓰고 싶은 곳",
    "choices": [
      {
        "key": "c01",
        "label": "나 자신",
        "comment": "내년엔 너에게 가장 먼저 시간을 내 주자."
      },
      {
        "key": "c02",
        "label": "가족",
        "comment": "가까워서 미뤄 둔 사람들에게, 내년엔 시간을 내 보자."
      },
      {
        "key": "c03",
        "label": "친구",
        "comment": "친구와 보낸 시간은 나중에 가장 많이 꺼내 보는 기억이 돼."
      },
      {
        "key": "c04",
        "label": "일",
        "comment": "마음 쏟고 싶은 일이 있다는 건 좋은 신호야."
      },
      {
        "key": "c05",
        "label": "배움",
        "comment": "배우는 시간만큼 너의 세계가 넓어질 거야."
      },
      {
        "key": "c06",
        "label": "쉼",
        "comment": "쉬는 데 쓴 시간은 낭비가 아니야."
      },
      {
        "key": "c07",
        "label": "사랑",
        "comment": "사랑에 쓰는 시간은 늘 모자라. 그러니 넉넉히."
      }
    ],
    "talk": "왜 거기에 시간을 쓰고 싶어?"
  },
  {
    "key": "n15_lessen",
    "part": "next",
    "kind": "word",
    "title": "덜어내고 싶은 것은?",
    "promptLabel": "내년에 덜어내고 싶은 것",
    "choices": [
      {
        "key": "c01",
        "label": "걱정"
      },
      {
        "key": "c02",
        "label": "야근"
      },
      {
        "key": "c03",
        "label": "미련"
      },
      {
        "key": "c04",
        "label": "군것질"
      },
      {
        "key": "c05",
        "label": "눈치"
      },
      {
        "key": "c06",
        "label": "완벽주의"
      },
      {
        "key": "c07",
        "label": "늦잠"
      },
      {
        "key": "c08",
        "label": "짐"
      },
      {
        "key": "c09",
        "label": "휴대폰 시간"
      },
      {
        "key": "c10",
        "label": "서운함"
      },
      {
        "key": "c11",
        "label": "조급함"
      },
      {
        "key": "c12",
        "label": "할부"
      }
    ],
    "talk": "어떻게 덜어내 볼 생각이야?",
    "commentTemplate": "내년엔 {단어}을(를) 조금 덜어내자. 비운 자리엔 좋은 게 들어올 거야."
  },
  {
    "key": "n16_hope",
    "part": "next",
    "kind": "option",
    "title": "나에게 바라는 모습은?",
    "promptLabel": "내년의 나에게 바라는 모습",
    "choices": [
      {
        "key": "c01",
        "label": "덜 애쓰는 나",
        "comment": "내년엔 조금 덜 애써도 충분할 거야."
      },
      {
        "key": "c02",
        "label": "더 용감한 나",
        "comment": "용기는 겁이 없는 게 아니라 겁나도 하는 거래."
      },
      {
        "key": "c03",
        "label": "더 건강한 나",
        "comment": "잘 먹고 잘 자는 것부터, 천천히."
      },
      {
        "key": "c04",
        "label": "더 다정한 나",
        "comment": "그 다정함, 너에게도 나눠 주자."
      },
      {
        "key": "c05",
        "label": "더 자유로운 나",
        "comment": "내년엔 정해진 길 밖으로도 걸어 보자."
      },
      {
        "key": "c06",
        "label": "지금 그대로의 나",
        "comment": "지금의 네가 내년에도 그대로이길."
      }
    ],
    "talk": "그런 나는 뭘 하고 있을까?"
  },
  {
    "key": "n17_gift",
    "part": "next",
    "kind": "word",
    "title": "고마운 사람에게 주고 싶은 것은?",
    "promptLabel": "내년에 고마운 사람에게 주고 싶은 것",
    "choices": [
      {
        "key": "c01",
        "label": "손편지"
      },
      {
        "key": "c02",
        "label": "따뜻한 밥 한 끼"
      },
      {
        "key": "c03",
        "label": "긴 휴가"
      },
      {
        "key": "c04",
        "label": "꽃다발"
      },
      {
        "key": "c05",
        "label": "깊은 잠"
      },
      {
        "key": "c06",
        "label": "내 시간"
      },
      {
        "key": "c07",
        "label": "여행 티켓"
      },
      {
        "key": "c08",
        "label": "진심 어린 사과"
      },
      {
        "key": "c09",
        "label": "안부 전화"
      },
      {
        "key": "c10",
        "label": "갓 구운 빵"
      },
      {
        "key": "c11",
        "label": "노래 한 곡"
      },
      {
        "key": "c12",
        "label": "같이 걷는 저녁"
      }
    ],
    "talk": "그 사람이 누구야?",
    "commentTemplate": "고마운 사람에게 {단어}을(를) 건네고 싶은 마음, 그게 이미 선물이야."
  },
  {
    "key": "n18_say",
    "part": "next",
    "kind": "option",
    "title": "나에게 가장 해 주고 싶은 말은?",
    "promptLabel": "내년의 나에게 해 주고 싶은 말",
    "choices": [
      {
        "key": "c01",
        "label": "잘하고 있어",
        "comment": "잘하고 있어. 내년에도, 정말로."
      },
      {
        "key": "c02",
        "label": "쉬어도 돼",
        "comment": "쉬어도 돼. 쉬는 동안에도 너는 충분해."
      },
      {
        "key": "c03",
        "label": "네 탓이 아니야",
        "comment": "혹시 또 힘든 날이 와도, 네 탓이 아니야."
      },
      {
        "key": "c04",
        "label": "같이 하자",
        "comment": "혼자가 아니라는 걸, 내년엔 더 자주 느끼길."
      },
      {
        "key": "c05",
        "label": "천천히 해도 돼",
        "comment": "천천히 가도 도착은 해."
      },
      {
        "key": "c06",
        "label": "나는 네 편이야",
        "comment": "이 편지만큼은 언제나 네 편이야."
      }
    ],
    "talk": "그 말이 왜 필요할 것 같아?"
  },
  {
    "key": "n19_season",
    "part": "next",
    "kind": "word",
    "title": "계절로 말하면?",
    "promptLabel": "내년을 계절로 말하면",
    "choices": [
      {
        "key": "c01",
        "label": "이른 봄"
      },
      {
        "key": "c02",
        "label": "한여름 바다"
      },
      {
        "key": "c03",
        "label": "가을 산책"
      },
      {
        "key": "c04",
        "label": "함박눈"
      },
      {
        "key": "c05",
        "label": "봄 소풍"
      },
      {
        "key": "c06",
        "label": "장마 끝"
      },
      {
        "key": "c07",
        "label": "첫 단풍"
      },
      {
        "key": "c08",
        "label": "연말 불빛"
      },
      {
        "key": "c09",
        "label": "벚꽃 엔딩"
      },
      {
        "key": "c10",
        "label": "해 뜨는 새벽"
      },
      {
        "key": "c11",
        "label": "여름밤"
      },
      {
        "key": "c12",
        "label": "입춘"
      }
    ],
    "talk": "왜 그 계절이야?",
    "commentTemplate": "너의 내년은 {단어} 같기를."
  },
  {
    "key": "n20_message",
    "part": "next",
    "kind": "option",
    "title": "함께할 사람에게 하고 싶은 말은?",
    "promptLabel": "내년에도 함께할 사람에게 하고 싶은 말",
    "choices": [
      {
        "key": "c01",
        "label": "고마워",
        "comment": "이 고마움을, 내년엔 꼭 말로 전하자."
      },
      {
        "key": "c02",
        "label": "미안해",
        "comment": "미안하다는 말은 늦어도 닿아."
      },
      {
        "key": "c03",
        "label": "더 자주 보자",
        "comment": "자주 보자는 약속, 내년엔 달력에 적어 두자."
      },
      {
        "key": "c04",
        "label": "늘 응원해",
        "comment": "네가 보낸 응원은 분명 그 사람에게 닿았을 거야."
      },
      {
        "key": "c05",
        "label": "그대로 있어 줘",
        "comment": "곁에 그대로 있는 사람, 그게 제일 귀해."
      },
      {
        "key": "c06",
        "label": "같이 가자",
        "comment": "같이 가는 길은 조금 덜 추워."
      }
    ],
    "talk": "그 말, 누구한테 하고 싶어?"
  }
];

const BY_KEY: ReadonlyMap<string, Question> = new Map(QUESTIONS.map((q) => [q.key, q]));

export function questionByKey(key: string): Question | undefined {
  return BY_KEY.get(key);
}
