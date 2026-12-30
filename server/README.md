# 판매용 앱 출시 안내

- `app/` 손님이 보는 화면: 홈, 스튜디오, 관제탑, 교대잠, 달빛 활공, 별씨앗 학교, 꿈지기(RPG)
- `server/` 회원, AI 대행, 사용량 제한, 자동결제. 설치할 패키지 없음 (Node 22.5 이상)
- 저장소 맨 위의 `index.html`, `studio/`, `office/`는 개인용이며 판매용과 데이터가 섞이지 않습니다.

## 켜 보기

```
cp server/.env.example server/.env    # 값 채우기. 비워 두면 그 기능만 꺼짐
node server/server.js                 # http://localhost:8080/app/
node --test server/test.js            # 자동 시험
```

`app/`만 정적 사이트에 올려도 게임, 학습 앱, 교대잠, 영상 자막 편집은 됩니다. 가입, AI, 결제는 서버가 있어야 합니다.

## 판매 방식

쪽집게처럼 앱마다 따로 파는 월 구독입니다. 카드 등록, 결제, 해지, AI 횟수, 보관함이 앱별로 나뉩니다.
가격은 `.env`의 `PRICE_STUDIO`, `PRICE_TOWER`, `PRICE_SLEEP`, `PRICE_BOOK`에서 바꿉니다. 이미 구독한 손님은 가입할 때 금액 그대로 결제됩니다.
달빛 활공, 별씨앗 학교, 꿈지기는 무료입니다.

## 출시 순서

1. 도메인을 사고 서버 앞에 https를 붙입니다. 예: Caddy `도메인 { reverse_proxy localhost:8080 }`. `.env`에 `BASE_URL=https://도메인`, `TRUST_PROXY=1`
2. `GEMINI_API_KEY`를 넣습니다. 손님용은 유료 등급 키를 쓰고, `DAILY_AI_LIMIT`으로 하루 요금 상한을 정합니다.
3. 토스페이먼츠 개발자센터의 **API 개별 연동** `test_` 키를 넣고 가입, 결제, 해지를 직접 해 봅니다.
4. 사업자등록과 통신판매업 신고 후, 토스페이먼츠 전자결제 계약과 **자동결제(빌링) 계약**을 신청합니다.
5. `BIZ_INFO`(상호, 대표자, 사업자등록번호, 통신판매업 신고번호, 주소)와 `CONTACT`를 채우고 `live_` 키로 바꿉니다. 비어 있으면 서버가 켜지지 않습니다.
6. 본인 카드로 실제 결제를 한 번 하고 토스 상점관리자에서 취소해 봅니다.

`app/terms.html`과 `app/privacy.html`은 초안입니다. 실제 결제를 켜기 전에 전문가에게 확인받으세요.

## 운영

- 계속 켜 두기: systemd나 pm2로 **한 개만** 실행합니다. 두 개를 동시에 켜면 안 됩니다. 갱신 결제는 5분마다 점검합니다.
- 백업: `server/data.sqlite`와 `BILLING_ENC_KEY`를 서로 다른 곳에 보관합니다. 켜진 상태의 백업은 `sqlite3 data.sqlite ".backup 백업.sqlite"`
- 비밀번호 분실: `node server/server.js reset-password 이메일` (본인 확인 후 임시 비밀번호 전달)
- 환불: 토스 상점관리자에서 취소합니다. 구독 해지는 손님의 「내 계정」에서 별도로 합니다.

## 아직 없는 것

- 이메일 인증과 비밀번호 찾기 메일, 결제 전 알림 메일
- 카드 교체 버튼 (해지 후 기간이 끝나면 새 카드로 다시 구독)
- 앱스토어, 플레이스토어용 앱

## 달빛 책방에 블로그 글 넣기

`python3 server/blog_books.py /home/사용자/relaxing-sound-app/vm` 을 실행하면 승인된 블로그 글을 네 편씩 묶어 `server/books/`에 책으로 만듭니다.
이 폴더는 공개되지 않고, 책방을 구독한 손님에게만 전문이 보입니다. 저작권이 있는 다른 사람의 글은 넣지 마세요.
