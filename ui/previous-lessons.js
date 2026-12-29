const previousLessons = [
  [
    [
      [
        "R과 L",
        "Turn right at the light."
      ],
      [
        "F와 P",
        "Please pick up a free fan in the park."
      ],
      [
        "V와 B",
        "Visitors can board the blue van."
      ],
      [
        "끝소리",
        "Please ask at the front desk."
      ],
      [
        "숫자",
        "We have thirteen seats left on the bus for thirty people."
      ],
      [
        "부정어",
        "We’re open on Thursday, not on Friday."
      ]
    ],
    [
      [
        "from June 3 to June 7",
        "from June third to June seventh"
      ],
      [
        "at 8:15 a.m.",
        "at eight fifteen A M"
      ],
      [
        "Flight 406",
        "flight four oh six"
      ],
      [
        "Gate 13 → Gate 30",
        "gate thirteen → gate thirty"
      ],
      [
        "$15.50 per person",
        "fifteen dollars and fifty cents per person"
      ],
      [
        "20% off",
        "twenty percent off"
      ]
    ]
  ],
  [
    [
      [
        "장소",
        "This picture was taken **in a bike shop**."
      ],
      [
        "첫눈에 보이는 것",
        "The first thing I can see is **a bicycle wheel**."
      ],
      [
        "왼쪽",
        "On the left side of the picture, **a man** is **kneeling next to the wheel**."
      ],
      [
        "오른쪽",
        "On the right side, **a woman in a red jacket** is **watching him**."
      ],
      [
        "배경",
        "In the background, I can see **several helmets**."
      ],
      [
        "외모·특징",
        "There is a woman **with long brown hair**."
      ],
      [
        "의상·액세서리",
        "There is a man **wearing a black suit**."
      ],
      [
        "행동·자세",
        "There is a woman **holding a cup of coffee**."
      ]
    ],
    [
      [
        "자전거 옆에 쪼그려 앉다",
        "crouch beside a bike"
      ],
      [
        "손이 닿는 곳에",
        "within reach"
      ],
      [
        "나사를 조이다",
        "tighten a screw"
      ],
      [
        "작업대에 펼쳐진",
        "spread out on a workbench"
      ],
      [
        "과일 무게를 재다",
        "weigh some fruit"
      ],
      [
        "상자에 쌓인",
        "stacked in crates"
      ],
      [
        "컵에 우유를 붓다",
        "pour milk into a cup"
      ],
      [
        "쟁반 위에",
        "on a tray"
      ],
      [
        "식탁을 차리다",
        "set the table"
      ],
      [
        "식탁 저 끝에",
        "at the far end of the table"
      ],
      [
        "보고서를 넘겨 보다",
        "flip through a report"
      ],
      [
        "프린터 옆에",
        "next to the printer"
      ],
      [
        "청중을 바라보다",
        "face the audience"
      ],
      [
        "화면에 투사된",
        "projected onto a screen"
      ],
      [
        "버스에 타다",
        "board a bus"
      ],
      [
        "비가림 시설 아래에",
        "under a shelter"
      ],
      [
        "여행 가방을 끌다",
        "pull a suitcase"
      ],
      [
        "탑승구 근처에",
        "near the departure gate"
      ],
      [
        "개를 산책시키다",
        "walk a dog"
      ],
      [
        "포장된 길을 따라",
        "along a paved path"
      ],
      [
        "사다리를 나르다",
        "carry a ladder"
      ],
      [
        "안전 콘으로 둘러싸인",
        "surrounded by cones"
      ],
      [
        "횡단보도로 건너다",
        "cross at a crosswalk"
      ],
      [
        "은행 길 건너편에",
        "across the street from a bank"
      ]
    ]
  ],
  [
    [
      [
        "언제 + 무엇",
        "I went there **yesterday morning**. I bought **two rolls**."
      ],
      [
        "빈도 + 누구",
        "I go there **twice a week**. I usually go with **my sister**."
      ],
      [
        "의향 + 이유",
        "Yes, I would. I like **warm bread**."
      ],
      [
        "선호 + 이유",
        "I prefer **exercising indoors**. I can **exercise even when it rains**."
      ],
      [
        "선택",
        "I’d choose **earlier opening hours**."
      ],
      [
        "이유",
        "The main reason is that **it saves me time**."
      ],
      [
        "내 상황",
        "For example, I can **pick up breakfast on my way to work**."
      ],
      [
        "결과",
        "That way, I don’t have to **make an extra trip**."
      ],
      [
        "제안",
        "They could **offer a free class**."
      ],
      [
        "이유",
        "The main reason is that **many beginners don’t know how to use the machines**."
      ],
      [
        "예시",
        "For example, a trainer could **show them how to use a bike**."
      ],
      [
        "결과",
        "That way, they’d feel more comfortable and be more likely to **join**."
      ]
    ],
    [
      [
        "이틀에 한 번",
        "every other day"
      ],
      [
        "몇 주에 한 번",
        "once every few weeks"
      ],
      [
        "아침에 일어나자마자",
        "first thing in the morning"
      ],
      [
        "점심시간에",
        "during my lunch break"
      ],
      [
        "걸어서 갈 수 있는 거리",
        "within walking distance"
      ],
      [
        "버스로 금방 가는 거리",
        "a short bus ride away"
      ],
      [
        "귀갓길에 들르다",
        "stop by on my way home"
      ],
      [
        "일부러 돌아가다",
        "go out of my way"
      ],
      [
        "대량으로 사다",
        "buy in bulk"
      ],
      [
        "온라인에서 가격을 비교하다",
        "compare prices online"
      ],
      [
        "월 이용료를 내다",
        "pay a monthly fee"
      ],
      [
        "입장료를 할인받다",
        "get a discount on admission"
      ],
      [
        "미리 주문하다",
        "order ahead"
      ],
      [
        "간단히 먹다",
        "grab a bite"
      ],
      [
        "혼자 운동하다",
        "work out on my own"
      ],
      [
        "수업에 등록하다",
        "sign up for a class"
      ],
      [
        "친구들과 밀린 이야기를 나누다",
        "catch up with friends"
      ],
      [
        "퇴근 후 긴장을 풀다",
        "unwind after work"
      ],
      [
        "알림을 끄다",
        "turn off notifications"
      ],
      [
        "지출을 관리하다",
        "keep track of my spending"
      ],
      [
        "자리를 미리 예약하다",
        "book a spot in advance"
      ],
      [
        "막판에 취소하다",
        "cancel at the last minute"
      ],
      [
        "고객 후기를 기준으로 고르다",
        "go by customer reviews"
      ],
      [
        "친구의 조언을 따르다",
        "take a friend’s advice"
      ]
    ]
  ],
  [
    [
      [
        "가격 + 포함 여부",
        "It’s **twelve dollars**. **Lunch** is included."
      ],
      [
        "시작 + 소요 시간",
        "It starts at **nine a.m.** It lasts **thirty minutes**."
      ],
      [
        "마감 + 재료비",
        "Please register by **July tenth**. **Materials** are included."
      ],
      [
        "맞음",
        "Yes, that’s right. Your interview with **Sara Kim** is at **ten a.m.** in Room **302**."
      ],
      [
        "틀림",
        "Actually, **painting** is for **advanced students**."
      ],
      [
        "취소",
        "No, **Printing at Home** has been canceled."
      ],
      [
        "개수",
        "There are **two sessions**."
      ],
      [
        "주제 + 시간 + 방",
        "**Phone Photography** is from **nine thirty** to **ten thirty a.m.** in Room **201**."
      ],
      [
        "면접자 + 시간 + 방",
        "Your interview with **Sara Kim** is at **ten a.m.** in Room **302**."
      ],
      [
        "강좌 + 시간 + 비용",
        "**Drawing** is from **nine** to **ten a.m.** It costs **fifteen dollars**."
      ]
    ],
    [
      [
        "5월 17일 토요일이에요",
        "It’s on Saturday, May seventeenth."
      ],
      [
        "오전 9시에 시작해요",
        "It starts at nine a.m."
      ],
      [
        "201호에서 열려요",
        "It’s in Room 201."
      ],
      [
        "도서관에서 열려요",
        "It’ll be held at the library."
      ],
      [
        "오후 1시부터 2시까지예요",
        "It runs from one to two p.m."
      ],
      [
        "1인당 12달러예요",
        "It’s twelve dollars per person."
      ],
      [
        "점심이 포함돼요",
        "Lunch is included."
      ],
      [
        "네, 맞아요",
        "Yes, that’s right."
      ],
      [
        "실제로는 3시에 시작해요",
        "Actually, it starts at three."
      ],
      [
        "취소됐어요",
        "It’s been canceled."
      ],
      [
        "2층으로 변경됐어요",
        "It’s been moved to the second floor."
      ],
      [
        "두 일정이 있어요",
        "There are two sessions."
      ]
    ]
  ],
  [
    [
      [
        "입장",
        "I agree that **new employees should have a mentor during their first month**."
      ],
      [
        "이유",
        "The main reason is that **they can save time**."
      ],
      [
        "경험",
        "For example, when **I started my first job**, **I used the wrong order form**."
      ],
      [
        "행동",
        "At that time, **a coworker showed me how to find the right form**."
      ],
      [
        "결과",
        "As a result, **I could finish my orders much faster**."
      ],
      [
        "결론",
        "That’s why I think **a mentor can be very helpful for new employees**."
      ]
    ],
    [
      [
        "일을 단계별로 알려 주다",
        "walk someone through a task"
      ],
      [
        "큰 손실로 이어지는 실수를 피하다",
        "avoid costly mistakes"
      ],
      [
        "역할을 분명히 나누다",
        "assign clear roles"
      ],
      [
        "중복 작업을 피하다",
        "avoid doing the same work twice"
      ],
      [
        "근무 시간을 유연하게 정하다",
        "set flexible hours"
      ],
      [
        "일과 가정의 균형을 맞추다",
        "balance work and family life"
      ],
      [
        "학생에게 발언권을 주다",
        "give students a say"
      ],
      [
        "프로젝트에 주인의식을 갖다",
        "take ownership of a project"
      ],
      [
        "과제를 단계로 나누다",
        "break a task into steps"
      ],
      [
        "꾸준히 발전하다",
        "make steady progress"
      ],
      [
        "반복 업무를 자동화하다",
        "automate routine tasks"
      ],
      [
        "고객 응대 시간을 확보하다",
        "free up time for customers"
      ],
      [
        "시험 운영하다",
        "run a trial"
      ],
      [
        "문제를 일찍 발견하다",
        "catch problems early"
      ],
      [
        "총비용을 비교하다",
        "compare the total cost"
      ],
      [
        "예산을 지키다",
        "stay within a budget"
      ],
      [
        "저녁 버스 노선을 늘리다",
        "add evening bus routes"
      ],
      [
        "귀가를 수월하게 하다",
        "make it easier to get home"
      ],
      [
        "다회용기로 바꾸다",
        "switch to reusable containers"
      ],
      [
        "쓰레기를 줄이다",
        "cut down on waste"
      ],
      [
        "규칙적으로 쉬다",
        "take regular breaks"
      ],
      [
        "눈의 피로를 예방하다",
        "prevent eye strain"
      ],
      [
        "시설을 주민에게 개방하다",
        "open facilities to the public"
      ],
      [
        "이웃의 교류를 돕다",
        "bring neighbors together"
      ]
    ]
  ]
];

// Bookmarks created before the Part 2 and 3 lesson revision.
previousLessons.push([[["질문에 바로 답하기","I usually ___."],["질문에 바로 답하기","I’d choose ___."],["두 번째 질문 또는 이유 답하기","I usually stay for ___."]]])
const lessonChanges={"1-0-2":"1-0-3","1-0-3":"1-0-4","1-0-4":"1-0-5","1-0-5":"1-0-6","1-1-7":"1-1-15","1-1-8":"1-1-16","1-1-9":"1-1-17","1-1-10":"1-1-18","1-1-11":"1-1-19","1-1-12":"1-1-20","1-1-13":"1-1-29","1-1-14":"1-1-30","1-1-15":"1-1-31","1-1-16":"1-1-32","1-1-17":"1-1-33","1-1-18":"1-1-34","1-1-19":"1-1-35","1-1-20":"1-1-36","1-1-21":"1-1-37","1-1-22":"1-1-38","1-1-23":"1-1-39","1-1-24":"1-1-40","1-1-25":"1-1-59","1-1-26":"1-1-60","1-1-27":"1-1-61","1-1-28":"1-1-62","1-1-29":"1-1-63","2-0-0":"old-5-0-0","2-0-1":"old-5-0-1","2-0-2":"2-0-0","2-0-3":"old-5-0-2","2-0-4":"2-0-1","2-0-5":"2-0-2","2-0-6":"2-0-3","2-1-9":"2-1-17","2-1-10":"2-1-18","2-1-11":"2-1-19","2-1-12":"2-1-20","2-1-13":"2-1-21","2-1-14":"2-1-22","2-1-15":"2-1-23","2-1-16":"2-1-24","2-1-17":"2-1-41","2-1-18":"2-1-42","2-1-19":"2-1-43","2-1-20":"2-1-44","2-1-21":"2-1-45","2-1-22":"2-1-46","2-1-23":"2-1-53","2-1-24":"2-1-54","2-1-25":"2-1-55","2-1-26":"2-1-56","2-1-27":"2-1-57","2-1-28":"2-1-58"}

previousLessons.push([[["R과 L","Turn right at the light."],["F와 P","Please pick up a free fan in the park."],["V와 B","Visitors can board the blue van."],["끝소리","Please ask at the front desk."],["숫자","We have thirteen seats left on the bus for thirty people."],["부정어","We’re open on Thursday, not on Friday."],["from June 3 to June 7","from June third to June seventh"],["at 8:15 a.m.","at eight fifteen A M"],["Flight 406","flight four oh six"],["Gate 13 → Gate 30","gate thirteen → gate thirty"],["$15.50 per person","fifteen dollars and fifty cents per person"],["20% off","twenty percent off"],["질문에 바로 답하기","It starts at ___."],["질문에 바로 답하기","Yes, that’s right. / Actually, ___."],["질문에 바로 답하기","There are ___ sessions."],["시간·장소·조건 채우기","It will be held in ___."],["시간·장소·조건 채우기","It will last ___."],["시간·장소·조건 채우기","From ___ to ___, ___ will speak about ___."],["변경 사항 또는 다음 일정 말하기","It’s been moved to ___."],["변경 사항 또는 다음 일정 말하기","Then, from ___ to ___, ___ will ___."],["시각","It starts at **ten thirty a.m.**"],["날짜","It takes place **on Monday, May fifth**."],["가격","It costs **twenty dollars per person**."],["맞는 정보","Yes, **that’s right**."],["시간 정정","Actually, **it starts at two, not three**."],["요금 정정","Actually, **the fee is thirty dollars**."],["여러 건","There are **two afternoon sessions**."],["장소","It will be held in **Room 204**."],["소요 시간","It will last **about an hour**."],["담당자","It will be led by **Jane Hill**."],["포함 항목","The fee includes **all the materials**."],["교통편","A shuttle will **pick you up at the station**."],["강의 시간과 주제","From **one** to **two**, **Nina Kim** will speak about **online sales**."],["면접 시간과 방","You’ll meet **Joe Lim** at **nine a.m.** in **Room 101**."],["시작 시각과 비용","**Yoga** starts at **eight** and costs **ten dollars**."],["장소 변경","It’s been moved to **the main hall**."],["일정 변경","It’s been moved to **Friday afternoon**."],["취소","**The afternoon tour** has been canceled."],["대체 일정","The tour has been replaced by **a workshop**."],["발표자 변경","**Ray Chen** will speak instead of **James Lee**."],["다음 면접","Then you’ll meet **Amy Park** at **two** in **Room 304**."],["다음 강연","Then, from **two** to **three**, **Ella Kim** will **discuss design**."],["다음 수업","The second class starts at **noon** and costs **eight dollars**."],["구체적인 경험이나 상황 말하기","For example, when ___, ___."]]]);
const allChanges={
 "0-0-0": "old-6-0-0",
 "0-0-1": "old-6-0-1",
 "0-0-2": "old-6-0-2",
 "0-0-3": "old-6-0-3",
 "0-0-4": "old-6-0-4",
 "0-0-5": "old-6-0-5",
 "0-1-0": "old-6-0-6",
 "0-1-1": "old-6-0-7",
 "0-1-2": "old-6-0-8",
 "0-1-3": "old-6-0-9",
 "0-1-4": "old-6-0-10",
 "0-1-5": "old-6-0-11",
 "1-0-3": "1-0-5",
 "1-0-4": "1-0-6",
 "1-0-5": "1-0-7",
 "1-0-6": "1-0-9",
 "1-1-29": "1-1-33",
 "1-1-30": "1-1-34",
 "1-1-31": "1-1-35",
 "1-1-32": "1-1-36",
 "1-1-33": "1-1-37",
 "1-1-34": "1-1-38",
 "1-1-35": "1-1-39",
 "1-1-36": "1-1-40",
 "1-1-37": "1-1-41",
 "1-1-38": "1-1-42",
 "1-1-39": "1-1-43",
 "1-1-40": "1-1-44",
 "1-1-41": "1-1-45",
 "1-1-42": "1-1-46",
 "1-1-43": "1-1-47",
 "1-1-44": "1-1-48",
 "1-1-45": "1-1-49",
 "1-1-46": "1-1-50",
 "1-1-47": "1-1-51",
 "1-1-48": "1-1-52",
 "1-1-49": "1-1-53",
 "1-1-50": "1-1-54",
 "1-1-51": "1-1-55",
 "1-1-52": "1-1-56",
 "1-1-53": "1-1-57",
 "1-1-54": "1-1-58",
 "1-1-55": "1-1-59",
 "1-1-56": "1-1-60",
 "1-1-57": "1-1-61",
 "1-1-58": "1-1-62",
 "1-1-59": "1-1-66",
 "1-1-60": "1-1-67",
 "1-1-61": "1-1-68",
 "1-1-62": "1-1-69",
 "1-1-63": "1-1-70",
 "1-1-64": "1-1-71",
 "1-1-65": "1-1-72",
 "1-1-66": "1-1-73",
 "1-1-67": "1-1-74",
 "1-1-68": "1-1-75",
 "1-1-69": "1-1-76",
 "1-1-70": "1-1-77",
 "2-0-0": "2-0-2",
 "2-0-1": "2-0-5",
 "2-0-2": "2-0-7",
 "2-0-3": "2-0-8",
 "2-1-17": "2-1-21",
 "2-1-18": "2-1-22",
 "2-1-19": "2-1-23",
 "2-1-20": "2-1-24",
 "2-1-21": "2-1-25",
 "2-1-22": "2-1-26",
 "2-1-23": "2-1-27",
 "2-1-24": "2-1-28",
 "2-1-25": "2-1-29",
 "2-1-26": "2-1-30",
 "2-1-27": "2-1-31",
 "2-1-28": "2-1-32",
 "2-1-29": "2-1-33",
 "2-1-30": "2-1-34",
 "2-1-31": "2-1-35",
 "2-1-32": "2-1-36",
 "2-1-33": "2-1-37",
 "2-1-34": "2-1-38",
 "2-1-35": "2-1-39",
 "2-1-36": "2-1-40",
 "2-1-37": "2-1-41",
 "2-1-38": "2-1-42",
 "2-1-39": "2-1-43",
 "2-1-40": "2-1-44",
 "2-1-41": "2-1-45",
 "2-1-42": "2-1-46",
 "2-1-43": "2-1-47",
 "2-1-44": "2-1-48",
 "2-1-45": "2-1-49",
 "2-1-46": "2-1-50",
 "2-1-47": "2-1-51",
 "2-1-48": "2-1-52",
 "2-1-49": "2-1-53",
 "2-1-50": "2-1-54",
 "2-1-51": "2-1-55",
 "2-1-52": "2-1-56",
 "2-1-53": "2-1-57",
 "2-1-54": "2-1-58",
 "2-1-55": "2-1-59",
 "2-1-56": "2-1-60",
 "2-1-57": "2-1-61",
 "2-1-58": "2-1-62",
 "2-1-59": "2-1-63",
 "2-1-60": "2-1-64",
 "2-1-61": "2-1-65",
 "2-1-62": "2-1-66",
 "2-1-63": "2-1-67",
 "2-1-64": "2-1-68",
 "3-0-0": "old-6-0-12",
 "3-0-1": "old-6-0-13",
 "3-0-2": "old-6-0-14",
 "3-0-3": "old-6-0-15",
 "3-0-4": "old-6-0-16",
 "3-0-5": "old-6-0-17",
 "3-0-6": "old-6-0-18",
 "3-0-7": "old-6-0-19",
 "3-1-0": "old-6-0-20",
 "3-1-1": "old-6-0-21",
 "3-1-2": "old-6-0-22",
 "3-1-3": "old-6-0-23",
 "3-1-4": "old-6-0-24",
 "3-1-5": "old-6-0-25",
 "3-1-6": "old-6-0-26",
 "3-1-7": "old-6-0-27",
 "3-1-8": "old-6-0-28",
 "3-1-9": "old-6-0-29",
 "3-1-10": "old-6-0-30",
 "3-1-11": "old-6-0-31",
 "3-1-12": "old-6-0-32",
 "3-1-13": "old-6-0-33",
 "3-1-14": "old-6-0-34",
 "3-1-15": "old-6-0-35",
 "3-1-16": "old-6-0-36",
 "3-1-17": "old-6-0-37",
 "3-1-18": "old-6-0-38",
 "3-1-19": "old-6-0-39",
 "3-1-20": "old-6-0-40",
 "3-1-21": "old-6-0-41",
 "3-1-22": "old-6-0-42",
 "4-0-3": "4-0-6",
 "4-0-4": "old-6-0-43",
 "4-0-5": "4-0-8",
 "4-0-6": "4-0-11",
 "4-0-7": "4-0-15",
 "4-1-5": "4-1-6",
 "4-1-6": "4-1-7",
 "4-1-7": "4-1-8",
 "4-1-8": "4-1-9",
 "4-1-9": "4-1-10",
 "4-1-10": "4-1-11",
 "4-1-11": "4-1-12",
 "4-1-12": "4-1-30",
 "4-1-21": "4-1-23",
 "4-1-22": "4-1-24",
 "4-1-23": "4-1-25",
 "4-1-24": "4-1-26",
 "4-1-25": "4-1-27",
 "4-1-26": "4-1-28",
 "4-1-27": "4-1-33",
 "4-1-28": "4-1-34",
 "4-1-29": "4-1-35",
 "4-1-30": "4-1-36",
 "4-1-31": "4-1-37",
 "4-1-32": "4-1-38"
};

previousLessons.push([[["추가 근거와 예시 · 필요할 때","Another reason is that ___."],["추가 근거와 예시 · 필요할 때","Another advantage is that ___."],["추가 근거와 예시 · 필요할 때","For instance, ___."]],[["추가 이유","Another reason is that **students can get useful feedback**."],["추가 장점","Another advantage is that **we can help each other keep practicing**."],["발표 피드백","For instance, **a classmate taught me how to speak more slowly**."],["그룹 연습","For instance, **my friends and I met every Saturday to practice**."]]]);
const part5Changes={
 "4-0-12": "old-7-0-0",
 "4-0-13": "old-7-0-1",
 "4-0-14": "old-7-0-2",
 "4-0-15": "4-0-12",
 "4-1-29": "old-7-1-0",
 "4-1-30": "old-7-1-1",
 "4-1-31": "old-7-1-2",
 "4-1-32": "old-7-1-3",
 "4-1-33": "4-1-29",
 "4-1-34": "4-1-30",
 "4-1-35": "4-1-31",
 "4-1-36": "4-1-32",
 "4-1-37": "4-1-33",
 "4-1-38": "4-1-34"
};

previousLessons.push([[["Q8 · 기본 정보","The fee is ___."],["Q8 · 기본 정보","___ will give a talk on ___."],["Q9 · 확인과 정정","The ___ has been canceled / moved to ___."],["Q9 · 확인과 정정","The fee for ___ is ___."],["Q10 · 여러 항목 안내","First, ___ will present ___ at ___."],["Q10 · 여러 항목 안내","Next, ___ will present ___ at ___."],["날짜와 장소","It will be held **on May 7 in Room 102**."],["시간과 길이","It starts **at ten** and lasts **one hour**."],["요금","The fee is **twenty dollars**."],["주제와 발표자","**Mia Lee** will give a talk on **urban gardening**."],["면접","You’ll meet **Grace Chen at ten in Room 204**."],["강좌","The advanced **violin** class costs **fifty dollars**."],["약속","**Mr. Kim** will meet you for **lunch at noon**."],["시간 범위","It runs **from nine to eleven**."],["정보 일치","Yes, that’s right. It starts **at nine**."],["시간 정정","Actually, it starts **at ten**, not nine."],["취소","The interview with **Sam West** has been **canceled**."],["회원가","The fee for members is **fifteen dollars**."],["재료비","Materials are **included in the fee**."],["별도 요금","You need to pay **extra for lunch**."],["무료 조건","Children **under twelve** get in **free**."],["합계","The total for both of you is **thirty dollars**."],["강연 수","There are **two talks after lunch**."],["첫 강연","First, **Mia Lee** will present **Garden Design at one**."],["다음 강연","Next, **Ben Park** will present **Growing Herbs at two**."],["면접 · 경력과 시간","First, **Grace Chen** has **three years of experience** and is scheduled for **ten**."],["수업 · 시간과 비용","Next, **the guitar class** starts **at eleven** and costs **forty dollars**."],["출장 · 일정과 만날 사람","First, you have **a meeting with Mr. Lee at nine**."],["행사 · 시간과 장소","Next, **the baking class** starts **at two in Hall B**."],["기간 · 주제","From **two to three**, **Sam** will speak about **design**."]]]);
const courseChanges={
 "1-1-78": "1-1-81",
 "1-1-79": "1-1-82",
 "1-1-80": "1-1-83",
 "2-0-6": "2-0-0",
 "2-1-45": "2-1-49",
 "2-1-46": "2-1-50",
 "2-1-47": "2-1-51",
 "2-1-48": "2-1-52",
 "2-1-49": "2-1-53",
 "2-1-50": "2-1-54",
 "2-1-51": "2-1-55",
 "2-1-52": "2-1-56",
 "2-1-53": "2-1-57",
 "2-1-54": "2-1-58",
 "2-1-55": "2-1-59",
 "2-1-56": "2-1-60",
 "2-1-57": "2-1-61",
 "2-1-58": "2-1-62",
 "2-1-59": "2-1-63",
 "2-1-60": "2-1-64",
 "2-1-61": "2-1-65",
 "2-1-62": "2-1-66",
 "2-1-63": "2-1-67",
 "2-1-64": "2-1-68",
 "2-1-65": "2-1-69",
 "2-1-66": "2-1-70",
 "2-1-67": "2-1-71",
 "2-1-68": "2-1-72",
 "3-0-2": "old-8-0-0",
 "3-0-3": "old-8-0-1",
 "3-0-4": "3-0-6",
 "3-0-5": "3-0-7",
 "3-0-6": "old-8-0-2",
 "3-0-7": "old-8-0-3",
 "3-0-8": "3-0-15",
 "3-0-9": "old-8-0-4",
 "3-0-10": "old-8-0-5",
 "3-1-0": "old-8-0-6",
 "3-1-1": "old-8-0-7",
 "3-1-2": "old-8-0-8",
 "3-1-3": "old-8-0-9",
 "3-1-4": "old-8-0-10",
 "3-1-5": "old-8-0-11",
 "3-1-6": "old-8-0-12",
 "3-1-7": "old-8-0-13",
 "3-1-8": "old-8-0-14",
 "3-1-9": "old-8-0-15",
 "3-1-10": "old-8-0-16",
 "3-1-11": "3-1-20",
 "3-1-12": "old-8-0-17",
 "3-1-13": "old-8-0-18",
 "3-1-14": "old-8-0-19",
 "3-1-15": "old-8-0-20",
 "3-1-16": "old-8-0-21",
 "3-1-17": "old-8-0-22",
 "3-1-18": "old-8-0-23",
 "3-1-19": "old-8-0-24",
 "3-1-20": "old-8-0-25",
 "3-1-21": "old-8-0-26",
 "3-1-22": "old-8-0-27",
 "3-1-23": "old-8-0-28",
 "3-1-24": "old-8-0-29",
 "4-1-23": "4-1-25",
 "4-1-24": "4-1-26",
 "4-1-25": "4-1-27",
 "4-1-26": "4-1-28",
 "4-1-27": "4-1-29",
 "4-1-28": "4-1-30",
 "4-1-29": "4-1-33",
 "4-1-30": "4-1-34",
 "4-1-31": "4-1-35",
 "4-1-32": "4-1-36",
 "4-1-33": "4-1-37",
 "4-1-34": "4-1-38"
};
