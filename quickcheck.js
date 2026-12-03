// 생기부 빠른 점검 · © 2026 Kang SeongHo
// 규칙은 tools/check.html(일람표 점검기)과 같다. 규칙을 고치면 두 곳을 함께 고친다.
'use strict';
window.QC = (() => {
  const LIMIT = { 자율: 1500, 동아리: 1500, 진로: 1500, 행동: 900, 교과: 1500, 자유학기: 3000 };
  const ALL = null; // 모든 항목
  const SUBJ = ['교과'];
  // 2026-11-16: 학교 PC의 '중학교 생기부 점검기' 최신판 규칙에 맞췄다.
  const BANNED = [
    ['공인어학·인증시험', /토익|토플|텝스|오픽|TOEIC|TOEFL|TEPS|OPIc|HSK|JLPT|JPT|DELF|DALF|TESTDAF|DSH|DSD|TORFL|DELE|한자능력검정|한자급수|한자자격|실용한자|상무한검|상공회의소\s*한자|인증\s*시험|급수\s*시험|컴활/gi, '공인어학시험·인증시험은 어떤 항목에도 기재 불가', ALL],
    ['대회', /대회|경시|올림피아드|경연|입상|(?:대|금|은|동|최우수|우수|장려|특)상(?:을)?\s*(?:수상|받)/g, '교내외 대회 참여·수상은 기재 불가(교내대회는 수상경력에만). 체육대회 같은 학교 행사인지 확인', ALL],
    ['교외상', /표창장|감사장|공로상/g, '교외 기관·단체의 상은 기재 불가', ALL],
    ['논문', /소?논문|학회지|학술지|학회(?:에서)?\s*발표/g, '논문 투고·학회 발표는 기재 불가', ALL],
    ['도서출간', /출간|저서/g, '도서출간 사실은 기재 불가', ALL],
    ['지식재산권', /특허|실용신안|상표\s*(?:출원|등록)/g, '지식재산권 출원·등록은 기재 불가', ALL],
    ['해외활동', /해외\s*(?:연수|봉사|캠프|활동)|어학\s*연수|교환\s*학생/g, '해외 활동실적은 기재 불가', ALL],
    ['부모 배경', /(?:아버지|어머니|부모님?|아빠|엄마|삼촌|이모|고모|친척)(?:의|가|께서|는|이)?\s*(?:직업|직장|회사|병원|의사|변호사|교수|대표|사장|약사|판사|검사|공무원|운영하)/g, '부모·친인척의 사회·경제적 지위 암시는 기재 불가', ALL],
    ['장학', /장학생|장학금/g, '장학 관련 내용은 기재 불가', ALL],
    ['해외여행', /해외\s*여행|외국\s*여행|(?:해외|외국)(?:에|으로)\s*(?:여행|다녀)/g, '해외여행 경험(기행문 등)은 부모의 경제적 지위를 암시해 기재 불가', ALL],
    ['사교육·상호명', /(?<!대)학원|과외|인강|메가스터디|이투스/g, '사교육·상호명은 기재 불가', ALL],
    ['특정 대학명', /[가-힣]{1,10}대학교/g, '특정 대학명은 기재 불가(문맥 확인)', ALL],
    ['자격증', /자격증|자격\s*(?:취득|획득)/g, '자격증 명칭·취득 사실은 기재 불가', ALL],
    ['온라인 강좌', /K-?MOOC|MOOC|KOCW|무크/gi, 'MOOC·KOCW 관련 사항은 교과 세특에 기재 불가', SUBJ],
    ['방과후학교', /방과\s*후/g, '방과후학교 활동은 기재 불가(동아리의 방과후학교스포츠클럽 클럽명만 예외)', ['교과', '행동', '자율', '진로', '자유학기']],
    ['연구보고서', /연구\s*보고서/g, '연구보고서(소논문) 관련은 세특 기재 불가, 창체에서도 제목·주제 등 불가', ['교과', '자율', '동아리', '진로']],
  ];
  // 금지로 단정하기 어려워 '확인 필요'로만 표시하는 후보
  const CAUTION_RULES = [
    ['상호명·기관명 후보', /카카오(?!톡)|캔바|미리캔버스|클래스카드|노션|뤼튼|엔트리|스크래치|롯데월드|에버랜드/gi, '구체적인 기관명·상호명은 입력 불가. 교육관련기관이거나 일반 명사로 바꿀 수 있는지 확인'],
    ['강사명 후보', /[가-힣]{2,4}\s*(?:강사|작가|교수|박사)(?:님)?(?=의|가|를|와|과|에게|를\s*초청|\s*초청)/g, '학생이 참여한 강의의 강사명은 입력 불가'],
    ['청소년단체', /청소년\s*단체|스카우트|아람단|누리단|한별단|RCY|우주소년단/g, '청소년단체는 동아리에 단체명만 입력하고 특기사항은 입력하지 않음'],
  ];
  const SPELLING = [
    [/되요/g, "'되요' → '돼요'"], [/몇일/g, "'몇일' → '며칠'"], [/역활/g, "'역활' → '역할'"],
    [/오랜동안/g, "'오랜동안' → '오랫동안'"], [/오랫만/g, "'오랫만' → '오랜만'"], [/금새/g, "'금새' → '금세'"],
    [/구지/g, "'구지' → '굳이'"], [/왠만/g, "'왠만' → '웬만'"], [/설겆이/g, "'설겆이' → '설거지'"],
    [/있슴|없슴/g, "'-슴' → '-음'"], [/어떻해/g, "'어떻해' → '어떡해'"], [/희안/g, "'희안' → '희한'"],
  ];
  const SPACING = [[/ {2,}(?=\S)/g, '연속 공백'], [/[ \t]+[.,]/g, '문장부호 앞 공백'], [/\.\.(?!\.)|\. \./g, '마침표 중복'], [/\t/g, '탭 문자']];
  const SYMBOLS = /[•‣⁃※〓←-⇿■-◿☀-⛿✀-➿⬀-⯿]/g;
  const PASSIVE = [
    [/생각(?:됨|된다|되어|되며|되는)/g, '피동 표현: 관찰한 사실로'], [/보여(?:짐|진다|지는|지며)/g, '피동 표현: 관찰한 사실로'],
    [/판단(?:됨|된다|되는)/g, '피동 표현: 관찰한 사실로'], [/것\s*같(?:음|다|아|은)/g, "추측 표현 '~것 같-': 관찰한 사실로"],
    [/듯\s*(?:함|하다|보임)/g, "추측 표현 '~듯': 관찰한 사실로"],
  ];
  const ENGLISH_OK = new Set(['AI', 'SNS', 'PPT', 'UCC', 'IT', 'TV', 'PAPS', 'CEO', 'PD', 'POP', 'CF', 'PC']);
  const CAUTION = ['산만', '부족함', '떨어짐', '못함', '느림', '불성실', '나쁨', '무관심', '거짓말', 'ㅋㅋ', 'ㅎㅎ', '기타등등'];

  const AI_TRACE = [
    [/\*\*[^*\n]+\*\*|^\s*#{1,6}\s|```/gm, 3, 'AI 답변의 서식 기호(**, #) 그대로 남음: 지우고 입력'],
    [/\$[^$\n]{1,60}\$|\\(?:frac|times|div|sqrt|cdot|left|right|alpha|beta|pi|leq|geq)\b|\^\{|_\{/g, 3, '수식 코드(LaTeX)가 그대로 남음: 나이스에서 깨짐. 글로 풀어 씀'],
    [/다음은\s|아래는\s|작성해\s*(?:드|봤|보았)|물론입니다|도움이\s*되었|수정한\s*(?:버전|내용)|생활기록부\s*[:：]|세특\s*[:：]|행발\s*[:：]/g, 2, 'AI 답변 앞뒤 문구가 남은 것 같음: 확인'],
  ];
  // ── 2026 하반기 기재요령 전달연수·점검표 반영 (2026-12-03, 점검기와 같음) ──
  const BRAND_SWAP = [
    [/네이버\s*밴드|구글\s*클래스룸|구글\s*클래스/gi, '교육 플랫폼, 온라인 클래스'],
    [/워크넷|커리어넷/g, '진로정보 사이트'],
    [/유튜버/g, '동영상 크리에이터, 개인 미디어 제작자'],
    [/유튜브|YouTube|티빙|넷플릭스|넷플|왓챠/gi, '동영상 공유 플랫폼(서비스)'],
    [/네이버|구글|Google|다음(?=\s*(?:포털|검색|사이트|카페|블로그))/gi, '포털 사이트'],
    [/카카오톡|카톡/g, '메신저'],
    [/인스타그램|인스타|페이스북|Instagram|Facebook/gi, 'SNS, 소셜 네트워킹 서비스'],
    [/패들렛|Padlet|띵커벨/gi, '온라인 협업 플랫폼'],
    [/틱톡|TikTok/gi, '엔터테인먼트 플랫폼'],
    [/(?<![가-힣])줌(?=을|를|으로|에서|\s*(?:화상|회의|수업))|Zoom/gi, '화상회의'],
    [/MBTI/g, '성격유형 검사'],
    [/아이패드|iPad|갤럭시\s*탭/gi, '태블릿 PC'],
    [/(?<![A-Za-z])VR(?![A-Za-z])/g, '가상현실'],
    [/(?<![A-Za-z])AR(?![A-Za-z])/g, '증강현실'],
    [/챗\s*지피티|챗\s*GPT|ChatGPT|(?<![A-Za-z])GPT(?![A-Za-z])/gi, '인공지능 챗봇, 인공지능 대화 프로그램'],
    [/홀랜드|Holland/gi, '직업선호도 검사'],
    [/유엔|(?<![A-Za-z])UN(?![A-Za-z])|유럽\s*연합|(?<![A-Za-z])EU(?![A-Za-z])|OECD|유네스코|UNESCO|유니세프|UNICEF/gi, '국제기구'],
  ];
  const BRAND_EN = new Set(['YOUTUBE', 'GOOGLE', 'INSTAGRAM', 'FACEBOOK', 'PADLET', 'TIKTOK', 'ZOOM', 'MBTI', 'IPAD', 'VR', 'AR', 'CHATGPT', 'GPT', 'HOLLAND', 'UN', 'EU', 'OECD', 'UNESCO', 'UNICEF']);
  const SELF_TONE = /느낌(?![표])|느꼈|느끼게\s*됨|다짐(?:함|했|하며|하는|을)|깨달(?:음|았|으며|게\s*됨)|이해(?:함|하게\s*됨)(?=\s*[.,]|\s*$)/gm;
  const SELF_TONE_MSG = "학생 내면을 단정하는 말(셀프 생기부 말투): '작성함, 표현함, 발표함, 의견을 밝힘, 태도를 보임, 지속적으로 관찰됨'처럼 관찰한 행동으로";
  const FOREIGN_CHAR = /[぀-ヿ㐀-䶿一-鿿豈-﫿]+/g;
  const HEALTH = /우울|공황|불안\s*장애|정신(?:과|건강의학|질환)|ADHD|주의력\s*결핍|자해|틱\s*장애|섭식\s*장애|거식|폭식|임신|성병|HIV/gi;
  const EXTRA_RULES = [
    ['기부', /기부|모금|후원금/g, 2, '물품·현금의 단순 기부는 어떤 항목에도 기재 불가', ALL],
    ['특별교육·심리치료', /심리\s*치료|특별\s*교육\s*(?:을\s*)?(?:이수|받)/g, 2, '학교폭력 가해학생의 특별교육 이수·심리치료 사실은 입력 불가. 다른 교육이면 문맥 확인', ALL],
    ['영재·발명 기관명', /[가-힣A-Za-z0-9]{2,}(?:과학)?영재(?:교육원|학급)|[가-힣]{2,}(?:교육지원청|교육청|대학교?)\s*(?:부설\s*)?(?:과학\s*)?영재(?:교육원|학급)|[가-힣]{2,}발명\s*교육\s*센터/g, 2, "영재교육기관·발명교육센터는 구체적인 명칭 없이 '영재교육원에서', '발명교육센터에서'로 입력", ALL],
    ['학생 글 인용', /[“"][^”"\n]{25,}[”"]/g, 1, '학생이 쓴 글을 그대로 인용하지 않도록 유의. 교사가 관찰한 내용으로 바꿔 씀', ALL],
    ['교과 특성 없음', /(?:수업에\s*)?(?:집중|참여|발표)(?:을|를)?\s*잘(?:함|하는|하며|하고)|(?:성실히|열심히|적극적으로)\s*참여함(?=\s*[.]|\s*$)/gm, 1, "'집중을 잘함, 참여를 잘함'처럼 교과 특성이 드러나지 않는 문장은 지양: 이 과목에서 한 활동과 결과로", SUBJ],
  ];
  // 학교 기준(학업성적관리위원회) 임원 재임기간 날짜. 점검기에서는 설정에서 바꾼다.
  const OFFICER_DATES = ['2026.03.01.', '2027.02.28.', '2027.01.08.'];
  const SUBJECT_WORD = /(?:^|[.]\s*)(?:이|본|해당|위)?\s*학생(?:은|는)\s/gm;
  const RECORD_WORD = /수행\s*평가|생활\s*기록부|생기부|세부\s*능력\s*및\s*특기\s*사항|세특|행발|평가\s*기준/g;

  const bytes = s => [...s].reduce((n, ch) => n + (ch.charCodeAt(0) < 128 ? 1 : 3), 0);

  function sentenceRanges(text) {
    const out = []; let start = 0, depth = 0;
    const push = (a, b) => { while (a < b && /\s/.test(text[a])) a++; while (b > a && /\s/.test(text[b - 1])) b--; if (a < b) out.push([a, b]); };
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if ('([{'.includes(ch)) depth++;
      else if (')]}'.includes(ch)) depth = Math.max(0, depth - 1);
      const boundary = ('.!?'.includes(ch) && depth === 0 && !(ch === '.' && /\d/.test(text[i - 1] || ''))) || ch === '\n';
      if (boundary) { push(start, ch === '\n' ? i : i + 1); start = i + 1; depth = ch === '\n' ? 0 : depth; }
    }
    push(start, text.length);
    return out;
  }
  function endsProperly(sent) {
    let core = sent.replace(/[”’"'」』)\s]+$/, '');
    if (!core.endsWith('.')) return false;
    core = core.slice(0, -1).replace(/[”’"'」』)\s]+$/, '');
    const code = core.charCodeAt(core.length - 1);
    return code >= 0xAC00 && code <= 0xD7A3 && [10, 16].includes((code - 0xAC00) % 28);
  }
  const isExempt = s => /^(해당\s*사항\s*없음\.?\s*)+$/.test(s) || /^\(.*\)$/.test(s) || /^[^\n]{1,20}[:：]$/.test(s) || /\d+\s*시간\s*\)?\.?$/.test(s) || s.replace(/[.\s]/g, '').length < 2;
  const OFFICER = /(?:(?:1|2)\s*학기\s*)?(?:전교|학년|학급)?\s*(?:학생\s*자치회\s*)?(?:부회장|회장|부반장|반장)/g;
  const TERM = /^\s*\(\s*\d{4}\.\s*\d{1,2}\.\s*\d{1,2}\.?\s*[-~∼～–]\s*\d{4}\.\s*\d{1,2}\.\s*\d{1,2}\.?\s*\)/;

  function check(text, field) {
    const issues = [];
    if (!text.trim()) return issues;
    const add = (sev, msg, start = -1, end = -1) => issues.push({ sev, msg, start, end });
    const each = (re, sev, msg) => { for (const m of text.matchAll(re)) add(sev, typeof msg === 'function' ? msg(m) : msg, m.index, m.index + m[0].length); };

    const limit = LIMIT[field];
    const n = bytes(text.trim());
    if (limit && n > limit) add(3, `${n.toLocaleString()}Byte로 한도 ${limit.toLocaleString()}Byte를 ${(n - limit).toLocaleString()}Byte 넘음`);
    for (const [kind, re, msg, scope] of BANNED) if (!scope || scope.includes(field)) each(re, 3, `기재 금지 후보(${kind}): ${msg}`);
    for (const [kind, re, msg] of CAUTION_RULES) each(re, 2, `${kind}: ${msg}`);
    const taken = [];
    for (const [re, to] of BRAND_SWAP) for (const m of text.matchAll(re)) {
      const a = m.index, b = a + m[0].length;
      if (taken.some(([x, y]) => a < y && x < b)) continue;
      taken.push([a, b]);
      add(3, `기관명·상호명: '${m[0]}'은(는) 사용 불가. '${to}'(으)로 바꿈`, a, b);
    }
    for (const [kind, re, sev, msg, scope] of EXTRA_RULES) if (!scope || scope.includes(field)) each(re, sev, `${kind}: ${msg}`);
    each(HEALTH, 2, '건강 정보: 개인정보 보호가 필요한 질병명·건강 정보는 기재하지 않음');
    each(SELF_TONE, 1, SELF_TONE_MSG);
    each(FOREIGN_CHAR, 3, '한자·일본어 등은 입력 불가: 생기부 문자는 한글(부득이하면 영문)만');
    if (field === '행동') each(OFFICER, 2, '임원 활동은 자율·자치활동에 기재하고 행특에는 쓰지 않음(중복 기재 금지)');
    if (field === '동아리') for (const m of text.matchAll(/\(([^()\n]{1,40}?)\s*[:：]\s*자율\s*동아리\s*\)\s*([^\n(.]*)/g)) {
      const intro = m[2].trim();
      if (intro.length > 30) add(2, `자율동아리 소개가 ${intro.length}자: 동아리명과 30자 이내 소개만 입력`, m.index, m.index + m[0].length);
    }
    for (const [re, msg] of SPELLING) each(re, 2, '맞춤법: ' + msg);
    for (const [re, msg] of SPACING) each(re, 2, msg + ' 확인');
    each(SYMBOLS, 2, '특수문자 입력 지양(기재요령 30쪽)');
    each(/^[ \t]*(?:\d{1,2}[.)](?!\d)|[①-⑳]|[가-하][.)]|[-•▶▸○●■□※])\s*|[①-⑳]/gm, 2, '문단구분 기호(번호) 입력 지양(기재요령 30쪽)');
    each(/[·ㆍ‧∙•]/g, 1, "가운데점: 쉼표나 '와/과', '및'으로 바꿀 수 있는지 검토");
    for (const m of text.matchAll(/[A-Za-z]+/g)) {
      // 한 글자(음이름 C·G, 변수 x 등)는 교과 내용에서 흔해 보지 않는다.
      if (m[0].length === 1 || ENGLISH_OK.has(m[0].toUpperCase()) || BRAND_EN.has(m[0].toUpperCase())) continue;
      if (/^(cm|mm|m|km|g|kg|mg|ml|mL|L)$/.test(m[0]) && /\d\s*$/.test(text.slice(0, m.index))) continue;
      add(2, `영문 '${m[0]}': 한글 표기나 허용 예외인지 검토`, m.index, m.index + m[0].length);
    }
    for (const [re, msg] of PASSIVE) each(re, 1, msg);
    for (const w of CAUTION) each(new RegExp(w, 'g'), 2, `'${w}': 관찰 근거와 문맥 확인`);
    if (field === '자율') for (const m of text.matchAll(OFFICER)) {
      const term = text.slice(m.index + m[0].length).match(TERM);
      if (!term) { add(2, "임원은 '전교·학년·학급'과 재임기간 (YYYY.MM.DD.-YYYY.MM.DD.) 병기 확인", m.index, m.index + m[0].length); continue; }
      if (!/전교|학년|학급/.test(m[0])) add(2, '임원의 전교·학년·학급 범위 확인', m.index, m.index + m[0].length);
      const odd = [...term[0].matchAll(/(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})/g)].map(d => `${d[1]}.${d[2].padStart(2, '0')}.${d[3].padStart(2, '0')}.`).filter(d => !OFFICER_DATES.includes(d));
      if (odd.length) add(2, `재임기간 날짜 ${odd.join(', ')}: 학교에서 정한 날짜(${OFFICER_DATES.join(', ')})인지, 학기 단위 선출인지 확인`, m.index + m[0].length, m.index + m[0].length + term[0].length);
    }
    const seenSent = new Map();
    for (const [a, b] of sentenceRanges(text)) {
      const sent = text.slice(a, b);
      const key = sent.replace(/\s/g, '').replace(/[.]$/, ''), k = (seenSent.get(key) || 0) + 1; seenSent.set(key, k);
      if (key.length >= 10 && k === 2) add(2, '같은 문장이 두 번 이상 들어 있음', a, b);
      if (isExempt(sent) || endsProperly(sent)) continue;
      add(2, '명사형 종결(~함, ~음, ~임)과 마침표 확인', Math.max(a, b - 6), b);
    }
    // 2026-11-16: 점검기와 같이 AI 글 흔적, 주어, 기록 용어를 본다.
    for (const [re, sev, msg] of AI_TRACE) each(re, sev, msg);
    each(SUBJECT_WORD, 1, "주어('학생은' 등)는 생략함");
    each(RECORD_WORD, 1, '기록 용어(수행평가·생기부 등) 대신 활동 내용으로 서술함');
    issues.sort((x, y) => y.sev - x.sev || x.start - y.start);
    return issues;
  }

  return { check, bytes, LIMIT };
})();
