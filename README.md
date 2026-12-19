# Career Hub · Soft Clay

블루 그레이 문서형 포트폴리오 테마입니다. Astro 정적 사이트로 빌드하며 한영 페이지, 접이식 좌측 탐색, 우측 목차, 검색, 직무 필터를 제공합니다.

## 로컬에서 보기

Node.js 24를 설치한 뒤 이 폴더에서 실행하세요.

```sh
npm ci
npm run dev
```

터미널에 표시되는 주소를 열면 됩니다. 배포용 빌드와 기본 검사는 아래와 같습니다.

```sh
npm run build
npm test
npm run preview
```

## GitHub Pages에 적용

1. `career-hub` 폴더 **안의 파일과 폴더 전체**를 GitHub 저장소 루트에 넣으세요. `.github` 폴더와 `package-lock.json`도 포함합니다.
2. 저장소의 Settings → Pages → Build and deployment에서 GitHub Actions를 선택하세요.
3. `main` 브랜치에 반영하면 배포 작업이 실행됩니다. 다른 기본 브랜치를 쓰면 `.github/workflows/deploy.yml`의 `branches`를 바꾸세요.
4. Actions에서 완료 여부와 Pages 주소를 확인하세요.

사용자 페이지 저장소는 루트 경로를 사용합니다. 일반 저장소는 저장소 이름을 경로에 자동 반영합니다. 로컬에서 별도 경로로 빌드하려면 `BASE_PATH`와 `SITE_URL` 환경 변수를 지정할 수 있습니다. [Astro 공식 배포 안내](https://docs.astro.build/en/guides/deploy/github/)

## 내 정보 수정

- `src/config.ts`에서 이름, 소개, 공개 연락처를 확인하고 수정하세요. 이력서에 기재된 이메일과 LinkedIn 주소를 넣었습니다.
- `src/content/ko/`와 `src/content/en/`에서 동일한 경로의 Markdown을 수정하세요. 포트폴리오와 이력서는 제공 자료를 바탕으로 정리했습니다. 학습 노트는 검토용 초안입니다.
- `index.md`는 해당 폴더의 상위 메뉴 페이지입니다. 하위 폴더와 글을 추가하면 메뉴 깊이가 자동으로 늘어납니다. 상위 폴더에는 `index.md`를 추가하세요.
- `title`, `summary`는 필수입니다. `order`, `navTitle`은 선택 사항입니다. 포트폴리오 사례는 홈과 포트폴리오 메뉴에 한 목록으로 표시됩니다. 기존 `roles`, `featured` 메타데이터는 화면 분류에 사용하지 않습니다.
- 포트폴리오는 배경, 목표, 역할, 접근, 진행, 결과, 회고의 7개 항목으로 구성했습니다. 수치와 공개 범위는 게시 전에 확인하세요.
- PDF가 준비되면 `public/resume/`에 넣고 `src/config.ts`의 `resumePdf`에 `resume/파일명.pdf`를 지정하세요. PDF가 없을 때는 인쇄·PDF 저장 버튼만 표시됩니다.
- Mermaid는 Markdown의 `mermaid` 코드 블록으로 표시할 수 있습니다. 모듈을 불러오지 못하면 원문을 표시합니다.

## 디자인

`src/styles/theme.css`의 색상 변수와 스타일을 수정하세요. 블루 그레이, 연보라, 민트 포인트와 은은한 입체감을 사용합니다. 움직임 줄이기를 설정한 사용자는 전환 효과를 줄입니다. 서체는 Pretendard 패키지로 포함됩니다.

공개 전에 전화번호, 상세 주소, 내부 자료와 고객사 식별 정보가 글이나 PDF에 포함되지 않았는지 확인하세요.

## 게시 전 확인

- EZDS 첫 재직 종료 월과 Vital Auto 종료 월은 제공 자료 사이에 차이가 있어 이력서에 연도만 표시했습니다. 증빙과 대조한 뒤 월을 추가하세요.
- 업무 시간과 팀 규모는 제공 자료 기준입니다. 공개 가능한 수치인지 확인하세요.
- PDF 파일은 포함하지 않았습니다. 현재 이력서의 인쇄 기능으로 PDF를 저장하거나 준비한 PDF를 설정에 연결할 수 있습니다.
