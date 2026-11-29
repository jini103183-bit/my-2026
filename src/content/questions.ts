// 가짜 문구: 질문·단어·코멘트 문장은 사용자가 나중에 한 번에 고친다 (docs/질문_초안.md).
// 서버에는 질문 번호(key)와 선택지 번호(choice key)만 저장한다 (docs/erd.md).
// 선택지 번호(c01~)는 자리 번호다. 실제 사용이 시작된 뒤에는 순서를 바꾸지 말고, 새 선택지는 새 번호로 덧붙인다.

export type Part = "year" | "next" | "me";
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
  me: { label: "세 번째 장", title: "나라는 사람", desc: "한 해를 지나온 나를 들여다봐요" },
};

export const QUESTIONS: Question[] = [
  {
    "key": "y01_word",
    "part": "year",
    "kind": "word",
    "title": "2026년을 한 단어로 표현한다면?",
    "promptLabel": "2026년을 한 단어로 표현하면",
    "choices": [
      {
        "key": "c01",
        "label": "성장"
      },
      {
        "key": "c02",
        "label": "버팀"
      },
      {
        "key": "c03",
        "label": "롤러코스터"
      },
      {
        "key": "c04",
        "label": "쉼표"
      },
      {
        "key": "c05",
        "label": "변화"
      },
      {
        "key": "c06",
        "label": "도전"
      },
      {
        "key": "c07",
        "label": "회복"
      },
      {
        "key": "c08",
        "label": "방황"
      },
      {
        "key": "c09",
        "label": "시작"
      },
      {
        "key": "c10",
        "label": "이별"
      },
      {
        "key": "c11",
        "label": "선물"
      },
      {
        "key": "c12",
        "label": "숙제"
      },
      {
        "key": "c13",
        "label": "사랑"
      },
      {
        "key": "c14",
        "label": "용기"
      },
      {
        "key": "c15",
        "label": "우당탕"
      },
      {
        "key": "c16",
        "label": "제자리걸음"
      },
      {
        "key": "c17",
        "label": "전환점"
      },
      {
        "key": "c18",
        "label": "마라톤"
      },
      {
        "key": "c19",
        "label": "새싹"
      },
      {
        "key": "c20",
        "label": "졸업"
      },
      {
        "key": "c21",
        "label": "물음표"
      },
      {
        "key": "c22",
        "label": "느낌표"
      },
      {
        "key": "c23",
        "label": "반전"
      },
      {
        "key": "c24",
        "label": "기적"
      }
    ],
    "talk": "왜 그 단어야?",
    "commentTemplate": "올해를 {단어}(으)로 기억하는 너는, 누구보다 진하게 한 해를 지나왔어."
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
      },
      {
        "key": "c08",
        "label": "대박",
        "comment": "놀랄 일이 많았던 해, 그만큼 반짝이는 순간도 많았어."
      },
      {
        "key": "c09",
        "label": "미안해",
        "comment": "미안하다는 말 뒤엔 늘 마음을 쓴 네가 있었어."
      },
      {
        "key": "c10",
        "label": "배고파",
        "comment": "잘 먹고 싶었던 해. 내년엔 더 맛있게 챙겨 먹자."
      },
      {
        "key": "c11",
        "label": "할 수 있어",
        "comment": "스스로에게 건넨 그 말이 너를 여기까지 데려왔어."
      },
      {
        "key": "c12",
        "label": "그럴 수 있지",
        "comment": "그럴 수 있다고 넘길 줄 아는 너, 마음이 넓어졌구나."
      },
      {
        "key": "c13",
        "label": "왜 이렇게 바빠",
        "comment": "바쁘게 달린 만큼, 이제는 숨 고를 차례야."
      },
      {
        "key": "c14",
        "label": "보고 싶다",
        "comment": "보고 싶은 사람이 있다는 건, 마음이 아직 따뜻하다는 거야."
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
      },
      {
        "key": "c13",
        "label": "친구의 메시지"
      },
      {
        "key": "c14",
        "label": "가족 밥상"
      },
      {
        "key": "c15",
        "label": "좋아하는 드라마"
      },
      {
        "key": "c16",
        "label": "운동"
      },
      {
        "key": "c17",
        "label": "반려동물"
      },
      {
        "key": "c18",
        "label": "달콤한 디저트"
      },
      {
        "key": "c19",
        "label": "따뜻한 샤워"
      },
      {
        "key": "c20",
        "label": "짧은 여행"
      },
      {
        "key": "c21",
        "label": "좋아하는 가수"
      },
      {
        "key": "c22",
        "label": "책 한 권"
      },
      {
        "key": "c23",
        "label": "혼자만의 시간"
      },
      {
        "key": "c24",
        "label": "커피 한 잔"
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
      },
      {
        "key": "c07",
        "label": "처음 해 본 일에 도전할 때",
        "comment": "처음 앞에서 망설이지 않는 네가 참 너다웠어."
      },
      {
        "key": "c08",
        "label": "사람들과 웃고 떠들 때",
        "comment": "사람들 사이에서 웃는 네 얼굴, 그게 너야."
      },
      {
        "key": "c09",
        "label": "계획대로 해냈을 때",
        "comment": "차근차근 그려 둔 길을 걸어가는 힘이 너에게 있어."
      },
      {
        "key": "c10",
        "label": "즉흥적으로 떠났을 때",
        "comment": "마음이 시키는 대로 움직일 줄 아는 것도 너의 멋이야."
      },
      {
        "key": "c11",
        "label": "누군가에게 기대었을 때",
        "comment": "기댈 줄 아는 것도 용기야. 그때의 너도 너였어."
      },
      {
        "key": "c12",
        "label": "무언가를 만들 때",
        "comment": "손끝에서 무언가가 생겨날 때, 너는 가장 반짝였어."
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
      },
      {
        "key": "c13",
        "label": "새벽 첫차"
      },
      {
        "key": "c14",
        "label": "여름 바닷가"
      },
      {
        "key": "c15",
        "label": "오랜 친구와의 재회"
      },
      {
        "key": "c16",
        "label": "엄마의 뒷모습"
      },
      {
        "key": "c17",
        "label": "첫 출근 날"
      },
      {
        "key": "c18",
        "label": "한밤의 야식"
      },
      {
        "key": "c19",
        "label": "눈 내린 골목"
      },
      {
        "key": "c20",
        "label": "콘서트 떼창"
      },
      {
        "key": "c21",
        "label": "혼자 본 영화"
      },
      {
        "key": "c22",
        "label": "할머니 집 마당"
      },
      {
        "key": "c23",
        "label": "합격 문자"
      },
      {
        "key": "c24",
        "label": "마지막 인사"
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
      },
      {
        "key": "c08",
        "label": "시간 부족",
        "comment": "늘 시간이 모자랐던 건, 그만큼 하고 싶은 게 많았다는 거야."
      },
      {
        "key": "c09",
        "label": "진로 고민",
        "comment": "어디로 갈지 고민한 시간도 길 위에 있던 시간이야."
      },
      {
        "key": "c10",
        "label": "잠 부족",
        "comment": "잠이 모자란 날들을 버틴 너, 내년엔 푹 자자."
      },
      {
        "key": "c11",
        "label": "이사·집 문제",
        "comment": "머물 곳이 흔들리는 동안에도 너는 너를 지켰어."
      },
      {
        "key": "c12",
        "label": "공부·시험",
        "comment": "책상 앞에서 보낸 시간은 어디 가지 않아."
      },
      {
        "key": "c13",
        "label": "사람 많은 곳",
        "comment": "북적임에 지쳤다는 건, 조용한 시간이 필요하다는 신호야."
      },
      {
        "key": "c14",
        "label": "끝없는 연락",
        "comment": "쉴 새 없이 울리던 알림 속에서도 잘 버텨 냈어."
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
      },
      {
        "key": "c13",
        "label": "리더십"
      },
      {
        "key": "c14",
        "label": "승부욕"
      },
      {
        "key": "c15",
        "label": "느긋함"
      },
      {
        "key": "c16",
        "label": "호기심"
      },
      {
        "key": "c17",
        "label": "솔직함"
      },
      {
        "key": "c18",
        "label": "질투"
      },
      {
        "key": "c19",
        "label": "책임감"
      },
      {
        "key": "c20",
        "label": "집콕 기질"
      },
      {
        "key": "c21",
        "label": "엉뚱함"
      },
      {
        "key": "c22",
        "label": "부지런함"
      },
      {
        "key": "c23",
        "label": "단호함"
      },
      {
        "key": "c24",
        "label": "여린 마음"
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
      },
      {
        "key": "c08",
        "label": "야식",
        "comment": "밤의 허기 대신 아침의 가뿐함을 고른 너, 멋져."
      },
      {
        "key": "c09",
        "label": "남 눈치 보기",
        "comment": "남의 눈 대신 네 마음을 먼저 보기로 했구나."
      },
      {
        "key": "c10",
        "label": "과소비",
        "comment": "아끼기로 한 마음은 내년의 너에게 주는 선물이야."
      },
      {
        "key": "c11",
        "label": "걱정 미리 하기",
        "comment": "오지 않은 일은 그때 가서 걱정해도 늦지 않아."
      },
      {
        "key": "c12",
        "label": "연락 기다리기",
        "comment": "기다리는 대신 네 하루를 살기로 했구나."
      },
      {
        "key": "c13",
        "label": "완벽하려는 마음",
        "comment": "조금 모자라도 괜찮아. 그게 사람이야."
      },
      {
        "key": "c14",
        "label": "싫은데 웃기",
        "comment": "싫은 건 싫다고 해도 돼. 그래도 너는 좋은 사람이야."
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
      },
      {
        "key": "c13",
        "label": "설렘"
      },
      {
        "key": "c14",
        "label": "잔잔함"
      },
      {
        "key": "c15",
        "label": "후련함"
      },
      {
        "key": "c16",
        "label": "먹먹함"
      },
      {
        "key": "c17",
        "label": "따스함"
      },
      {
        "key": "c18",
        "label": "아릿함"
      },
      {
        "key": "c19",
        "label": "산뜻함"
      },
      {
        "key": "c20",
        "label": "무덤덤"
      },
      {
        "key": "c21",
        "label": "벅참"
      },
      {
        "key": "c22",
        "label": "싱숭생숭"
      },
      {
        "key": "c23",
        "label": "말랑함"
      },
      {
        "key": "c24",
        "label": "단단함"
      }
    ],
    "talk": "왜 그 온도인 것 같아?",
    "commentTemplate": "지금 마음의 온도는 {단어}. 그 온도 그대로 괜찮아."
  },
  {
    "key": "y10_sentence",
    "part": "year",
    "kind": "option",
    "title": "2026년을 한 문장으로 끝낸다면?",
    "promptLabel": "2026년을 한 문장으로",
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
      },
      {
        "key": "c07",
        "label": "나를 더 알게 됐다",
        "comment": "너를 알아 간 해는 앞으로를 위한 지도가 돼."
      },
      {
        "key": "c08",
        "label": "정신없이 지나갔다",
        "comment": "정신없던 날들 속에도 분명 네가 해낸 게 있어."
      },
      {
        "key": "c09",
        "label": "새로운 시작이었다",
        "comment": "시작한 해는 늘 다음 해를 기대하게 만들어."
      },
      {
        "key": "c10",
        "label": "생각보다 괜찮았다",
        "comment": "괜찮았다고 말할 수 있는 해, 충분히 좋은 해야."
      },
      {
        "key": "c11",
        "label": "많이 울고 많이 컸다",
        "comment": "운 만큼 자랐어. 그 눈물도 다 너의 키가 됐어."
      },
      {
        "key": "c12",
        "label": "좋은 사람들을 만났다",
        "comment": "좋은 사람을 만난 해는 오래 따뜻해."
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
      },
      {
        "key": "c13",
        "label": "선크림"
      },
      {
        "key": "c14",
        "label": "노트북"
      },
      {
        "key": "c15",
        "label": "손수건"
      },
      {
        "key": "c16",
        "label": "우산"
      },
      {
        "key": "c17",
        "label": "립밤"
      },
      {
        "key": "c18",
        "label": "수첩"
      },
      {
        "key": "c19",
        "label": "상비약"
      },
      {
        "key": "c20",
        "label": "보조 배터리"
      },
      {
        "key": "c21",
        "label": "사진 한 장"
      },
      {
        "key": "c22",
        "label": "행운 부적"
      },
      {
        "key": "c23",
        "label": "여유 한 스푼"
      },
      {
        "key": "c24",
        "label": "웃음"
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
      },
      {
        "key": "c08",
        "label": "자격증 따기",
        "comment": "한 장의 자격증 뒤엔 꾸준한 너의 시간이 쌓일 거야."
      },
      {
        "key": "c09",
        "label": "이사하기",
        "comment": "새로운 공간은 새로운 일상을 데려와."
      },
      {
        "key": "c10",
        "label": "연애하기",
        "comment": "마음을 열어 두면, 좋은 사람은 찾아와."
      },
      {
        "key": "c11",
        "label": "돈 모으기",
        "comment": "차곡차곡 모은 만큼 내년의 선택지가 넓어질 거야."
      },
      {
        "key": "c12",
        "label": "혼자 살아 보기",
        "comment": "혼자 살아 보는 건 너를 가장 잘 알게 되는 방법이야."
      },
      {
        "key": "c13",
        "label": "악기 배우기",
        "comment": "서툰 소리도 언젠가 너만의 노래가 될 거야."
      },
      {
        "key": "c14",
        "label": "봉사하기",
        "comment": "누군가를 돕는 시간은 결국 너를 채워 줄 거야."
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
      },
      {
        "key": "c13",
        "label": "한강"
      },
      {
        "key": "c14",
        "label": "서점"
      },
      {
        "key": "c15",
        "label": "헬스장"
      },
      {
        "key": "c16",
        "label": "영화관"
      },
      {
        "key": "c17",
        "label": "숲길"
      },
      {
        "key": "c18",
        "label": "해외"
      },
      {
        "key": "c19",
        "label": "내 방"
      },
      {
        "key": "c20",
        "label": "맛집"
      },
      {
        "key": "c21",
        "label": "야구장"
      },
      {
        "key": "c22",
        "label": "꽃시장"
      },
      {
        "key": "c23",
        "label": "섬"
      },
      {
        "key": "c24",
        "label": "할머니 댁"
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
      },
      {
        "key": "c08",
        "label": "건강",
        "comment": "몸에 쓰는 시간은 모든 시간의 바탕이 돼."
      },
      {
        "key": "c09",
        "label": "취미",
        "comment": "좋아하는 걸 하는 시간이 너를 너답게 해."
      },
      {
        "key": "c10",
        "label": "여행",
        "comment": "떠나 있는 시간이 돌아온 너를 새롭게 만들 거야."
      },
      {
        "key": "c11",
        "label": "돈 관리",
        "comment": "돈을 돌보는 시간은 마음의 여유를 만들어."
      },
      {
        "key": "c12",
        "label": "반려동물",
        "comment": "작은 친구와 보내는 시간만큼 다정한 건 없지."
      },
      {
        "key": "c13",
        "label": "동네",
        "comment": "가까운 곳을 아끼는 사람은 어디서든 편안해."
      },
      {
        "key": "c14",
        "label": "기록",
        "comment": "적어 둔 하루는 나중에 큰 선물이 돼."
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
      },
      {
        "key": "c13",
        "label": "카페인"
      },
      {
        "key": "c14",
        "label": "스트레스"
      },
      {
        "key": "c15",
        "label": "택배 상자"
      },
      {
        "key": "c16",
        "label": "비교"
      },
      {
        "key": "c17",
        "label": "자책"
      },
      {
        "key": "c18",
        "label": "술자리"
      },
      {
        "key": "c19",
        "label": "쇼핑 앱"
      },
      {
        "key": "c20",
        "label": "미룬 일"
      },
      {
        "key": "c21",
        "label": "늦은 답장"
      },
      {
        "key": "c22",
        "label": "군살"
      },
      {
        "key": "c23",
        "label": "불면"
      },
      {
        "key": "c24",
        "label": "의무감"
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
      },
      {
        "key": "c07",
        "label": "더 꾸준한 나",
        "comment": "매일 조금씩이면 충분해. 꾸준함은 그렇게 생겨."
      },
      {
        "key": "c08",
        "label": "더 여유로운 나",
        "comment": "내년엔 서두르지 않아도 다 제때 올 거야."
      },
      {
        "key": "c09",
        "label": "더 솔직한 나",
        "comment": "마음을 말하는 연습, 내년엔 조금 더 해 보자."
      },
      {
        "key": "c10",
        "label": "더 단단한 나",
        "comment": "흔들려도 다시 서는 것, 그게 단단함이야."
      },
      {
        "key": "c11",
        "label": "더 많이 웃는 나",
        "comment": "웃을 일을 기다리지 말고, 먼저 웃어 보자."
      },
      {
        "key": "c12",
        "label": "새로운 나",
        "comment": "아직 만나지 못한 너를 내년엔 만나게 될 거야."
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
      },
      {
        "key": "c13",
        "label": "맛있는 커피"
      },
      {
        "key": "c14",
        "label": "포근한 목도리"
      },
      {
        "key": "c15",
        "label": "함께 찍은 사진"
      },
      {
        "key": "c16",
        "label": "생일 파티"
      },
      {
        "key": "c17",
        "label": "좋아하는 책"
      },
      {
        "key": "c18",
        "label": "깜짝 선물"
      },
      {
        "key": "c19",
        "label": "영화 한 편"
      },
      {
        "key": "c20",
        "label": "안마"
      },
      {
        "key": "c21",
        "label": "케이크"
      },
      {
        "key": "c22",
        "label": "고맙다는 말"
      },
      {
        "key": "c23",
        "label": "같이 가는 여행"
      },
      {
        "key": "c24",
        "label": "꼭 안아 주기"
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
      },
      {
        "key": "c07",
        "label": "충분해",
        "comment": "지금의 너로 충분해. 더 증명하지 않아도 돼."
      },
      {
        "key": "c08",
        "label": "수고했어",
        "comment": "올해도 수고했어. 내년에도 수고할 너에게 미리 박수를."
      },
      {
        "key": "c09",
        "label": "너답게 해",
        "comment": "남들 말고 너답게. 그게 제일 잘 어울려."
      },
      {
        "key": "c10",
        "label": "실수해도 괜찮아",
        "comment": "실수는 길을 잃은 게 아니라 길을 찾는 중이야."
      },
      {
        "key": "c11",
        "label": "이미 잘 해냈어",
        "comment": "돌아보면 너는 이미 많은 걸 해냈어."
      },
      {
        "key": "c12",
        "label": "사랑해",
        "comment": "누구보다 먼저, 네가 너를 사랑해 주길."
      }
    ],
    "talk": "그 말이 왜 필요할 것 같아?"
  },
  {
    "key": "n19_season",
    "part": "next",
    "kind": "word",
    "title": "2027년에 기다려지는 순간은?",
    "promptLabel": "2027년에 기다려지는 순간",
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
      },
      {
        "key": "c13",
        "label": "늦가을 낙엽"
      },
      {
        "key": "c14",
        "label": "초여름 바람"
      },
      {
        "key": "c15",
        "label": "눈 오는 밤"
      },
      {
        "key": "c16",
        "label": "봄날 오후"
      },
      {
        "key": "c17",
        "label": "소나기 갠 하늘"
      },
      {
        "key": "c18",
        "label": "크리스마스 아침"
      },
      {
        "key": "c19",
        "label": "가을 하늘"
      },
      {
        "key": "c20",
        "label": "첫눈 오는 날"
      },
      {
        "key": "c21",
        "label": "한겨울 햇살"
      },
      {
        "key": "c22",
        "label": "꽃샘추위"
      },
      {
        "key": "c23",
        "label": "여름 축제"
      },
      {
        "key": "c24",
        "label": "새해 첫날"
      }
    ],
    "talk": "왜 그 순간이 기다려져?",
    "commentTemplate": "2027년의 {단어}, 그 순간이 너에게 꼭 오기를."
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
      },
      {
        "key": "c07",
        "label": "보고 싶어",
        "comment": "보고 싶다는 말은 아껴 두지 말자."
      },
      {
        "key": "c08",
        "label": "사랑해",
        "comment": "사랑한다는 말, 내년엔 조금 더 자주."
      },
      {
        "key": "c09",
        "label": "건강하자",
        "comment": "오래 함께하려면 우리 둘 다 건강해야 해."
      },
      {
        "key": "c10",
        "label": "기대도 돼",
        "comment": "기대도 된다는 말이 그 사람에게 큰 쉼이 될 거야."
      },
      {
        "key": "c11",
        "label": "내가 있잖아",
        "comment": "네가 곁에 있다는 것만으로 그 사람은 덜 외로울 거야."
      },
      {
        "key": "c12",
        "label": "우리 잘하고 있어",
        "comment": "함께 걸어온 길이 그 증거야."
      }
    ],
    "talk": "그 말, 누구한테 하고 싶어?"
  },
  {
    "key": "m21_energy",
    "part": "me",
    "kind": "word",
    "title": "나를 채우는 에너지는?",
    "promptLabel": "나를 채우는 에너지",
    "choices": [
      {
        "key": "c01",
        "label": "몰입"
      },
      {
        "key": "c02",
        "label": "자유"
      },
      {
        "key": "c03",
        "label": "다정함"
      },
      {
        "key": "c04",
        "label": "호기심"
      },
      {
        "key": "c05",
        "label": "성취감"
      },
      {
        "key": "c06",
        "label": "평온"
      },
      {
        "key": "c07",
        "label": "모험"
      },
      {
        "key": "c08",
        "label": "연결"
      },
      {
        "key": "c09",
        "label": "창작"
      },
      {
        "key": "c10",
        "label": "배움"
      },
      {
        "key": "c11",
        "label": "유머"
      },
      {
        "key": "c12",
        "label": "질서"
      },
      {
        "key": "c13",
        "label": "고요"
      },
      {
        "key": "c14",
        "label": "열정"
      },
      {
        "key": "c15",
        "label": "감사"
      },
      {
        "key": "c16",
        "label": "영감"
      },
      {
        "key": "c17",
        "label": "여유"
      },
      {
        "key": "c18",
        "label": "설렘"
      },
      {
        "key": "c19",
        "label": "신뢰"
      },
      {
        "key": "c20",
        "label": "아름다움"
      },
      {
        "key": "c21",
        "label": "놀이"
      },
      {
        "key": "c22",
        "label": "소속감"
      },
      {
        "key": "c23",
        "label": "독립"
      },
      {
        "key": "c24",
        "label": "인정"
      }
    ],
    "talk": "그 에너지는 언제 제일 차올라?",
    "commentTemplate": "너를 채우는 건 {단어}. 그 에너지가 있는 곳으로 자주 가자."
  },
  {
    "key": "m22_charge",
    "part": "me",
    "kind": "option",
    "title": "방전됐을 때 나의 충전법은?",
    "promptLabel": "방전됐을 때 나의 충전법",
    "choices": [
      {
        "key": "c01",
        "label": "혼자 푹 잔다",
        "comment": "잘 자는 것만큼 확실한 충전은 없지."
      },
      {
        "key": "c02",
        "label": "사람을 만난다",
        "comment": "사람에게서 힘을 얻는 너, 곁에 좋은 사람을 많이 두자."
      },
      {
        "key": "c03",
        "label": "맛있는 걸 먹는다",
        "comment": "맛있는 한 끼로 다시 일어서는 너, 그거 진짜 능력이야."
      },
      {
        "key": "c04",
        "label": "몸을 움직인다",
        "comment": "몸이 움직이면 마음도 따라 움직이는 사람이구나."
      },
      {
        "key": "c05",
        "label": "멀리 떠난다",
        "comment": "떠날 줄 아는 사람은 돌아올 힘도 가지고 와."
      },
      {
        "key": "c06",
        "label": "방을 정리한다",
        "comment": "주변을 정리하며 마음까지 정리하는 너, 단정하고 멋져."
      },
      {
        "key": "c07",
        "label": "아무 생각 없이 영상을 본다",
        "comment": "아무 생각 없는 시간도 너에겐 꼭 필요한 쉼이야."
      },
      {
        "key": "c08",
        "label": "누군가에게 털어놓는다",
        "comment": "털어놓을 사람이 있다는 건 큰 복이야."
      },
      {
        "key": "c09",
        "label": "글로 적는다",
        "comment": "적으면서 너를 들여다보는 사람, 그래서 단단한가 봐."
      },
      {
        "key": "c10",
        "label": "음악을 크게 듣는다",
        "comment": "좋아하는 노래 하나면 다시 힘이 나는 너."
      },
      {
        "key": "c11",
        "label": "나에게 선물을 산다",
        "comment": "스스로를 챙길 줄 아는 것, 잘하고 있어."
      },
      {
        "key": "c12",
        "label": "그냥 버틴다",
        "comment": "버티는 것도 힘이지만, 내년엔 기대는 법도 하나 챙기자."
      }
    ],
    "talk": "제일 최근에 충전한 건 언제야?"
  },
  {
    "key": "m23_drain",
    "part": "me",
    "kind": "word",
    "title": "나를 닳게 하는 것은?",
    "promptLabel": "나를 닳게 하는 것",
    "choices": [
      {
        "key": "c01",
        "label": "무례함"
      },
      {
        "key": "c02",
        "label": "소음"
      },
      {
        "key": "c03",
        "label": "재촉"
      },
      {
        "key": "c04",
        "label": "거짓말"
      },
      {
        "key": "c05",
        "label": "무관심"
      },
      {
        "key": "c06",
        "label": "반복"
      },
      {
        "key": "c07",
        "label": "간섭"
      },
      {
        "key": "c08",
        "label": "애매함"
      },
      {
        "key": "c09",
        "label": "갈등"
      },
      {
        "key": "c10",
        "label": "혼잡"
      },
      {
        "key": "c11",
        "label": "불공평"
      },
      {
        "key": "c12",
        "label": "통제"
      },
      {
        "key": "c13",
        "label": "지루함"
      },
      {
        "key": "c14",
        "label": "허세"
      },
      {
        "key": "c15",
        "label": "뒷말"
      },
      {
        "key": "c16",
        "label": "무책임"
      },
      {
        "key": "c17",
        "label": "어색한 침묵"
      },
      {
        "key": "c18",
        "label": "경쟁"
      },
      {
        "key": "c19",
        "label": "완벽 강요"
      },
      {
        "key": "c20",
        "label": "시간 낭비"
      },
      {
        "key": "c21",
        "label": "약속 어김"
      },
      {
        "key": "c22",
        "label": "감정 소모"
      },
      {
        "key": "c23",
        "label": "잔소리"
      },
      {
        "key": "c24",
        "label": "기다림"
      }
    ],
    "talk": "그럴 땐 어떻게 버텨?",
    "commentTemplate": "{단어} 앞에서 닳는 너를 알게 된 것만으로, 너를 지키는 법을 하나 배운 거야."
  },
  {
    "key": "m24_friends",
    "part": "me",
    "kind": "option",
    "title": "친구들이 말하는 나는?",
    "promptLabel": "친구들이 말하는 나",
    "choices": [
      {
        "key": "c01",
        "label": "듬직한 사람",
        "comment": "다들 너에게 기대는 이유가 있었네. 가끔은 너도 기대."
      },
      {
        "key": "c02",
        "label": "웃긴 사람",
        "comment": "네가 있는 자리는 늘 조금 더 밝아져."
      },
      {
        "key": "c03",
        "label": "다정한 사람",
        "comment": "너의 다정함은 생각보다 멀리까지 닿아."
      },
      {
        "key": "c04",
        "label": "엉뚱한 사람",
        "comment": "엉뚱함은 남이 못 보는 걸 보는 눈이야."
      },
      {
        "key": "c05",
        "label": "똑 부러지는 사람",
        "comment": "믿고 맡길 수 있는 사람, 그게 너야."
      },
      {
        "key": "c06",
        "label": "조용한데 깊은 사람",
        "comment": "말수가 적어도 네 마음의 깊이는 다 전해져."
      },
      {
        "key": "c07",
        "label": "분위기 메이커",
        "comment": "너 덕분에 웃은 사람이 올해 참 많았을 거야."
      },
      {
        "key": "c08",
        "label": "고민 상담소",
        "comment": "남의 이야기를 들어 준 만큼, 네 이야기도 들려줘."
      },
      {
        "key": "c09",
        "label": "계획 담당",
        "comment": "네 계획 덕분에 다들 편하게 따라왔을 거야."
      },
      {
        "key": "c10",
        "label": "즉흥 담당",
        "comment": "네가 던진 \"가자!\"가 누군가의 최고의 하루가 됐을지도 몰라."
      },
      {
        "key": "c11",
        "label": "맛집 지도",
        "comment": "맛있는 걸 나눌 줄 아는 사람은 늘 환영받아."
      },
      {
        "key": "c12",
        "label": "잘 모르겠다",
        "comment": "모르겠다는 건 아직 보여 줄 모습이 많다는 거야."
      }
    ],
    "talk": "너도 그 말에 동의해?"
  },
  {
    "key": "m25_value",
    "part": "me",
    "kind": "word",
    "title": "나를 지키는 단어 하나는?",
    "promptLabel": "나를 지키는 단어",
    "choices": [
      {
        "key": "c01",
        "label": "정직"
      },
      {
        "key": "c02",
        "label": "사랑"
      },
      {
        "key": "c03",
        "label": "성실"
      },
      {
        "key": "c04",
        "label": "균형"
      },
      {
        "key": "c05",
        "label": "존중"
      },
      {
        "key": "c06",
        "label": "책임"
      },
      {
        "key": "c07",
        "label": "겸손"
      },
      {
        "key": "c08",
        "label": "진심"
      },
      {
        "key": "c09",
        "label": "배려"
      },
      {
        "key": "c10",
        "label": "꾸준함"
      },
      {
        "key": "c11",
        "label": "낙관"
      },
      {
        "key": "c12",
        "label": "공정"
      },
      {
        "key": "c13",
        "label": "건강"
      },
      {
        "key": "c14",
        "label": "가족"
      },
      {
        "key": "c15",
        "label": "우정"
      },
      {
        "key": "c16",
        "label": "자존감"
      },
      {
        "key": "c17",
        "label": "감사"
      },
      {
        "key": "c18",
        "label": "호기심"
      },
      {
        "key": "c19",
        "label": "인내"
      },
      {
        "key": "c20",
        "label": "여유"
      },
      {
        "key": "c21",
        "label": "신념"
      },
      {
        "key": "c22",
        "label": "유연함"
      },
      {
        "key": "c23",
        "label": "용기"
      },
      {
        "key": "c24",
        "label": "다정"
      }
    ],
    "talk": "그 단어가 왜 중요해?",
    "commentTemplate": "그리고 너를 지키는 단어, {단어}. 어떤 해가 와도 그 단어는 네 편이야."
  }
];

const BY_KEY: ReadonlyMap<string, Question> = new Map(QUESTIONS.map((q) => [q.key, q]));

export function questionByKey(key: string): Question | undefined {
  return BY_KEY.get(key);
}
