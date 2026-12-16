// ===== 아티스트(밴드) 데이터 =====
// name: 결과 화면에 표시되는 정식 이름 / debut: 'YYYY-MM-DD'
// image·scheduleUrl은 팀별로 따로 넣고 싶을 때만 추가하세요. (없으면 아래 기본값 사용)
const DEFAULT_BAND_IMAGE = '';   // 모든 팀 공통 사진 (교체하려면 이 파일을 바꾸세요)
const TIMETABLE_URL = 'https://www.instagram.com/p/DgrqyAEErxP/?img_index=1';  // 찰떡궁합과 만날 수 있는 시간
const BAND_IMAGE_DIR = 'data/artist_picture';   // 사진 폴더
const BAND_IMAGE_EXT = 'jpg';            // 확장자

const BANDS = [
  { name: '혁오', debut: '2014-09-18', image: 'ho.jpg' },
  { name: '실리카겔', debut: '2025-08-21', image: 'silicagel.jpg' },
  { name: '터치드', debut: '2021-01-21', image: 'touched.jpg' },
  { name: 'Lacuna', debut: '2018-12-12', image: 'Lacuna.jpg' },
  { name: '극동아시아타이거즈', debut: '2020-04-08', image: 'tigers.jpg' },
  { name: 'Dragon Pony', debut: '2024-09-26', image: 'Dragon Pony.jpg' },
  { name: '지소쿠리클럽', debut: '2022-10-23', image: 'jisokuri.jpg' },  // TODO 정식 이름 확인
  { name: '나상현씨밴드', debut: '2014-12-01', image: 'na.jpg' },
  { name: '까치산', debut: '2023-02-22', image: 'kkachisan.jpg' },
  { name: 'Tokai', debut: '2025-01-05', image: 'Tokai.jpg' },
  { name: 'LUCY', debut: '2020-05-08', image: 'LUCY.jpg' },
  { name: 'CNBLUE', debut: '2010-01-14', image: 'CNBLUE.jpg' },
  { name: 'FTISLAND', debut: '2007-06-08', image: 'FTISLAND.jpg' },  // TODO 정식 이름 확인
  { name: 'Redoor', debut: '2021-01-09', image: 'Redoor.jpg' },
  { name: 'ONEWE', debut: '2019-05-13', image: 'ONEWE.jpg' },  // TODO 정식 이름 확인
  { name: '캔트비블루', debut: '2024-06-20', image: 'cantbe.jpg' },  // TODO 정식 이름 확인
  { name: 'AxMxP', debut: '2025-09-10', image: 'AxMxP.jpg' },  // TODO 정식 이름 확인
  { name: '컨파인드 화이트', debut: '2020-12-29', image: 'confined.jpg' },
  { name: '58D', debut: '2018-03-14', image: '58D.jpg' },
  { name: 'THE SOLUTIONS', debut: '2012-06-08', image: 'THE SOLUTIONS.jpg' },
  { name: 'IDIOTAPE', debut: '2010-07-13', image: 'IDIOTAPE.jpg' },  // TODO 정식 이름 확인
  { name: '초록불꽃소년단', debut: '2015-03-04', image: 'greenfire.jpg' },  // TODO 정식 이름 확인
  { name: 'KARDI', debut: '2022-09-25', image: 'KARDI.jpg' },
  { name: 'LOW HIGH LOW', debut: '2019-11-13', image: 'LOW HIGH LOW.jpg' },  // TODO 정식 이름 확인
  { name: '포져군단', debut: '2024-05-30', image: 'poser.jpg' },  // TODO 정식 이름 확인
  { name: 'OYSTERS', debut: '2024-08-12', image: 'OYSTERS.jpg' },
  { name: 'LIFERADIO', debut: '2024-01-20', image: 'LIFERADIO.jpg' },
  { name: '산보', debut: '2024-09-19', image: 'sanbo.jpg' },
  { name: 'FuturePeerClub', debut: '2025-04-14', image: 'FuturePeerClub.jpg' },  // TODO 정식 이름 확인
  { name: '오월오일', debut: '2019-08-27', image: 'oo.jpg' },
];

// 찰떡궁합 사진 테두리 색 (명단에 없는 팀은 기존 주황 #ff4d00)
const BAND_COLORS = {};
['Tokai', '까치산', '나상현씨밴드', '지소쿠리클럽', 'Dragon Pony', '극동아시아타이거즈', '터치드', '혁오', '실리카겔', 'Lacuna']
  .forEach(n => BAND_COLORS[n] = '#1BCAD2');
['FuturePeerClub', '산보', 'OYSTERS', '포져군단', 'LOW HIGH LOW', '초록불꽃소년단', 'THE SOLUTIONS', 'KARDI', 'LIFERADIO', 'IDIOTAPE']
  .forEach(n => BAND_COLORS[n] = '#DFDFDF');
