# 포트폴리오 작성 템플릿

이 파일은 복사용입니다. 사이트는 이 파일을 읽지 않습니다. 기관, 저자, 연구, 링크는 모두 가상 예시입니다.

[설정](#공통-설정) · [국문](#국문-예시) · [영문](#영문-예시) · [입력 규칙](#입력-규칙)

## 사용법

1. 국문 예시에서 필요한 `### ID`부터 다음 항목 직전까지 복사해 [portfolio.ko.md](../portfolio.ko.md)의 같은 `##` 제목 아래에 붙입니다. `<!--`와 `-->` 사이에 넣으면 표시되지 않습니다.
2. ID와 내용을 바꿉니다. 날짜, 유형, 링크, 인쇄 옵션은 국문 항목 안의 YAML 블록에만 적습니다. 날짜가 없는 소개와 관심 분야에는 이 블록이 필요 없습니다.
3. [portfolio.en.md](../portfolio.en.md)의 해당 섹션에도 영문 예시에서 같은 ID를 복사하고 번역을 채웁니다. 영어 항목이 없으면 국문에만 보입니다. 소개와 관심 분야는 양쪽 모두 필요합니다.
4. 로컬에서는 `npm run watch`를 실행하고 저장 후 빌드 완료 메시지가 나오면 브라우저를 새로고침합니다. 변경 사항을 main에 푸시하면 GitHub Actions에서 사이트를 빌드하고 배포합니다.

## 공통 설정

아래는 data.yaml 맨 위 설정 예시입니다. 기존 이력 목록은 유지하고 필요한 값만 수정하세요. 사진 파일은 저장소의 assets/img에 둡니다.

```yaml
profile:
  alias: _EXAMPLE
  email: name@example.com
  phone: "010-****-0000"
  birth: "2000.01.01"
  photo: assets/img/profile.jpg
  website: https://example.com/
  social:
    Notion: https://example.com/notes
    Instagram: https://example.com/photos
    Discord: https://example.com/contact
    GitHub: https://github.com/example

languages: [Python, C, JavaScript, Rust]
tools: [AXIOM, EnCase, Autopsy, FTK Imager]
```

## 입력 규칙

| 이름 | 입력 방법 |
| --- | --- |
| `### ID` | 영문 대소문자, 숫자, 하이픈으로 구성합니다. 국문과 영문의 ID는 대소문자까지 일치해야 합니다. `about`, `skill`은 고정입니다. |
| `start` | 필수. 시작일·발표일·게재일·취득일을 `"2026-03-15"`처럼 적습니다. 월까지만 표시하려면 `"2026-03"`으로 적습니다. |
| `end` | 종료일 또는 자격 만료일을 `"2026-03-31"` 또는 `"2026-03"` 형식으로 적습니다. 진행 중이면 `"present"`, 단일 날짜면 생략합니다. |
| `summary` | true면 요약본과 전체본, false 또는 생략하면 전체본에만 인쇄됩니다. 웹에는 모두 보입니다. |
| `url` | 선택. https://로 시작하는 대표 링크 한 개입니다. 추가 링크는 설명의 Markdown 목록에 넣습니다. |
| `type` | 논문·발표는 아래 네 가지 중 하나, 특허는 `application`(출원) 또는 `granted`(등록)를 적습니다. 수상에서 competition은 메달, 생략하면 트로피입니다. |
| `number` | 특허의 출원번호 또는 등록번호입니다. 따옴표로 감싸고, 공개하지 않을 때는 줄을 생략합니다. |
| `highlight` | 수상 아이콘 강조 여부입니다. true 또는 false를 사용합니다. |

| 논문·발표 유형 | 분류 | 기준 |
| --- | --- | --- |
| journal | 학술지 논문 · Journal Articles | 학술지에 게재된 논문 |
| conference | 학술대회 논문 · Conference Papers | 프로시딩에 논문으로 수록된 경우 |
| oral | 구두 발표 · Oral Presentations | 발표 실적을 기록할 때. 프로시딩이 없어도 됩니다. |
| poster | 포스터 발표 · Poster Presentations | 포스터 발표 실적 |

논문·발표는 위 유형 순서로 묶고 유형 안에서는 최신순으로 정렬합니다. 저자 순서, 학술지·대회명, 권호·페이지는 실제 기록대로 입력하세요. DOI가 없으면 자료 링크를 쓰거나 url을 생략합니다. 연구 과제와 관련 논문을 함께 적을 때는 각각 다른 ID를 줍니다.

굵은 제목과 그 다음 한 단락은 제목과 부제입니다. 각각 빈 줄을 둡니다. 이후 목록에 세부 내용을 씁니다. 학력의 평점 또는 GPA는 한 줄에 따로 적으면 웹에서 숨겨지고 인쇄물에만 나옵니다. 소개와 관심 분야는 기존 블록을 교체합니다.

특허는 발명의 명칭을 제목으로, 국가를 부제로 적습니다. 출원 중에는 `start`에 출원일을 `"2026-08-15"` 또는 `"2026-08"` 형식으로 적습니다. 등록되면 같은 ID에서 `type`을 `granted`로 바꾸고 등록일과 등록번호로 갱신하세요. 날짜, 구분, 번호, 링크는 국문에서 영문으로 공유됩니다. 웹과 인쇄본 모두 최신순으로 표시됩니다.

논문·발표의 저자 목록과 특허의 발명자 목록에서 본인 이름만 `**홍길동**` 또는 `**Gildong Hong**`처럼 감싸세요. 이 사이트는 해당 목록의 굵은 글씨를 웹과 인쇄본에서 밑줄로 표시합니다.

연구 과제의 부제는 주관 기관명입니다. 제목 아래의 `<!-- 주관 기관명 -->` 또는 `<!-- Lead institution -->` 줄 전체를 실제 기관명으로 교체하세요. 비워 둘 때는 주석 그대로 두세요.

## 국문 예시

~~~~markdown
## 소개

### about

**홍길동**

서울특별시 성북구

디지털포렌식과 파일 시스템을 연구합니다.

분석 과정의 재현성과 기록 방법에 관심이 있습니다.

- 분석 · 문서화 · 협업

## 학력

### example-ms

```yaml
start: "2026-03"
end: "present"
summary: true
```

**예시대학교 일반대학원**

정보보안학과 디지털포렌식전공 석사과정

### example-bs

```yaml
start: "2022-03"
end: "2026-02"
summary: true
```

**예시대학교**

정보보호학과 공학사

- 전체 평점 4.00/4.50 · 전공 평점 4.10/4.50

## 논문 및 학술발표

### journal-study

```yaml
type: journal
start: "2026-09"
summary: true
url: https://example.com/article
```

**파일 복구 결과의 재현성 평가**

예시포렌식학회지 12권 3호, 20–31쪽

- **홍길동**, 김연구
- [연구 자료](https://example.com/data)

### conference-study

```yaml
type: conference
start: "2026-10"
summary: true
url: https://example.com/proceedings
```

**파일 메타데이터 비교 방법**

예시 디지털포렌식 학술대회 논문집, 45–50쪽

- 김연구, **홍길동**

### oral-study

```yaml
type: oral
start: "2026-05"
summary: false
url: https://example.com/slides
```

**모바일 기록의 시간대 해석**

예시정보학회 춘계학술대회 · 서울

- 발표자 **홍길동** · 공동 연구 김연구

### poster-study

```yaml
type: poster
start: "2026-04"
summary: false
```

**데이터 보존 절차의 시각화**

예시 대학원 연구 교류회 · 부산

- **홍길동**, 김연구 · 포스터 P-12

## 특허

### patent-application

```yaml
type: application
start: "2026-08-15"
number: "10-2026-0000000"
summary: false
```

**디지털 증거의 처리 이력을 기록하는 방법**

대한민국

- 발명자 · **홍길동**, 김연구
- 출원인 · 예시대학교 산학협력단

### patent-granted

```yaml
type: granted
start: "2026-05-12"
number: "10-0000000"
summary: true
url: https://example.com/patent
```

**분석 보고서의 변경 이력을 시각화하는 장치**

대한민국

- 발명자 · 김연구, **홍길동**
- 특허권자 · 예시대학교 산학협력단

## 참여 연구 과제

### research-study

```yaml
start: "2026-03"
end: "present"
summary: true
url: https://example.com/research
```

**디지털 증거 기록 표준화 연구**

<!-- 주관 기관명 -->

- 분석 기록의 공통 항목 정의 및 검증
- 관련 성과 [학술지 논문](https://example.com/article)

## 프로젝트

### example-project

```yaml
start: "2025-07"
end: "2025-11"
summary: true
url: https://example.com/demo
```

**분석 보고서 생성 도구**

예시연구실 · 팀 프로젝트

- 역할과 기여 내용을 첫 줄에 적습니다.
- 분석 결과를 표로 변환하는 기능 구현
- [소스 코드](https://example.com/code)

## 문제 출제

### example-challenge

```yaml
start: "2025-10"
summary: false
url: https://example.com/challenge
```

**사라진 일정**

예시 CTF[Track] · Mobile Forensics

- 개인 출제 · 일정 기록을 분석하는 시나리오 제작
- 분야 · 모바일 포렌식, 시간대 분석

## 활동

### example-ta

```yaml
start: "2026-03"
end: "2026-06"
summary: true
```

**디지털포렌식 개론 수업 조교**

예시대학교 정보보안학과

- 실습 자료 준비 및 수강생 질의응답
- 과제 채점 및 피드백 제공

### example-lab

```yaml
start: "2025-04"
end: "present"
summary: true
```

**포렌식 연구회**

예시대학교 · 운영진

- 월례 세미나 기획 및 발표

## 수상

### example-prize

```yaml
type: competition
start: "2025-09"
highlight: true
summary: true
```

**예시 디지털포렌식 경진대회**

예시학회

- 최우수상 · 팀 예시 · 일반부

### example-certificate

```yaml
start: "2025-02"
highlight: false
summary: false
```

**우수 수료상**

예시교육원

- 연구 과정 우수 수료

## 교육 및 연수

### example-training

```yaml
start: "2025-01"
end: "2025-02"
summary: true
```

**디지털포렌식 실무 과정**

예시교육원

- 40시간 이수 · 분석 보고서 작성 실습

## 자격증

### example-cert

```yaml
start: "2025-03"
end: "2028-03"
summary: true
```

**예시 분석 자격 2급**

예시자격원

## 스킬 및 관심분야

### skill

**관심 분야**

- 디지털포렌식
- 파일 시스템 분석
- 분석 자동화
~~~~

## 영문 예시

~~~~markdown
## About

### about

**Gildong Hong**

Seongbuk-gu, Seoul, South Korea

I study digital forensics and file systems.

My interests include reproducible analysis and documentation.

- Analysis · Documentation · Collaboration

## Education

### example-ms

**Example University**

M.S. in Cyber Security (Digital Forensics)

### example-bs

**Example University**

B.Eng. in Information Security

- GPA 4.00/4.50 · Major GPA 4.10/4.50

## Publications & Presentations

### journal-study

**Evaluating Reproducibility in File Recovery**

Example Journal of Forensics, 12(3), 20–31

- **Gildong Hong**, Yeongu Kim
- [Research data](https://example.com/data)

### conference-study

**Comparing File Metadata**

Proceedings of the Example Digital Forensics Conference, pp. 45–50

- Yeongu Kim, **Gildong Hong**

### oral-study

**Interpreting Time Zones in Mobile Records**

Example Spring Symposium · Seoul

- Presented by **Gildong Hong** with Yeongu Kim

### poster-study

**Visualizing Data Preservation Procedures**

Example Graduate Research Forum · Busan

- **Gildong Hong**, Yeongu Kim · Poster P-12

## Patents

### patent-application

**Method for Recording the Chain of Custody of Digital Evidence**

South Korea

- Inventors · **Gildong Hong**, Yeongu Kim
- Applicant · Example University Industry-Academic Cooperation Foundation

### patent-granted

**Device for Visualizing the Revision History of Analysis Reports**

South Korea

- Inventors · Yeongu Kim, **Gildong Hong**
- Patent holder · Example University Industry-Academic Cooperation Foundation

## Research Projects

### research-study

**Standardizing Digital Evidence Records**

<!-- Lead institution -->

- Defined and validated common fields in analysis records.
- [Related article](https://example.com/article)

## Projects

### example-project

**Analysis Report Generator**

Example Lab · Team project

- Describe your contribution first.
- Implemented tabular exports of analysis results.
- [Source code](https://example.com/code)

## Challenge Authoring

### example-challenge

**Missing Appointment**

Example CTF[Track] · Mobile Forensics

- Independently designed a scenario using calendar records.
- Topics · Mobile forensics and time zones

## Activities

### example-ta

**Teaching Assistant, Introduction to Digital Forensics**

Department of Information Security, Example University

- Prepared lab materials and answered students’ questions.
- Graded assignments and provided feedback.

### example-lab

**Forensics Study Group**

Example University · Organizer

- Organized and presented monthly seminars.

## Honors & Awards

### example-prize

**Example Digital Forensics Challenge**

Example Society

- Grand Prize · Team Example · Open Division

### example-certificate

**Award for Excellence**

Example Academy

- Graduated with distinction.

## Training

### example-training

**Practical Digital Forensics**

Example Academy

- Completed 40 hours of practical training in forensic reporting.

## Certifications

### example-cert

**Example Analyst, Level 2**

Example Certification Board

## Skills & Interests

### skill

**Interests**

- Digital forensics
- File system analysis
- Analysis automation
~~~~

