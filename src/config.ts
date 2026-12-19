export const profile = {
  name: { ko: '전수환', en: 'Soohwan Jeon' },
  brand: 'Soohwan Jeon',
  headline: {
    ko: 'IVI 실차 검증과 진단 분석 경험을 바탕으로 고객과 개발팀의 기술 협업을 조율합니다.',
    en: 'IVI validation and automotive diagnostics engineer with experience coordinating customers and engineering teams.',
  },
  // Add your public contact links and resume PDFs when ready.
  contacts: [
    { label: 'Email', href: 'mailto:sjds100@gmail.com' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/soohwan-jeon' },
  ] as { label: string; href: string }[],
  resumePdf: { ko: '', en: '' },
};

export type Lang = 'ko' | 'en';
export const languages: Lang[] = ['ko', 'en'];
export const labels = {
  ko: { home: '홈', portfolio: '포트폴리오', resume: '이력서', blog: '학습 기록', search: '페이지 검색', contents: '이 페이지에서', menu: '메뉴', noResults: '검색 결과가 없습니다', searchHint: '제목과 요약 검색', print: '인쇄 / PDF 저장', download: 'PDF 다운로드', selected: '포트폴리오', areas: '역량 영역', explore: '더 살펴보기', homeIntro: '하드웨어, 프로토콜, 소프트웨어와 조율 경험을 포트폴리오와 학습 기록으로 정리합니다.', skip: '본문으로 이동' },
  en: { home: 'Home', portfolio: 'Portfolio', resume: 'Resume', blog: 'Study Log', search: 'Search pages', contents: 'On this page', menu: 'Menu', noResults: 'No results found', searchHint: 'Search titles and summaries', print: 'Print / Save PDF', download: 'Download PDF', selected: 'Portfolio', areas: 'Capability areas', explore: 'Explore', homeIntro: 'A portfolio of hardware, protocol, software and coordination experience, alongside learning notes.', skip: 'Skip to content' },
};
