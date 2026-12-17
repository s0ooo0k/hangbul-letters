# 항불장군 마을 우체국 ❄️📮

팔로워가 주민 캐릭터를 만들고 항불장군에게 연말 편지를 보내는 사이트.

- `/` : 주민 만들기 → 눈 오는 마을을 걸어다니다가 우체통에 편지 넣기 (편지 보낸 주민은 마을에 남아 돌아다님)
- `/mailbox` : 항불장군 전용 우편함 (로그인 필요, 마을 뷰 / 목록 뷰)

## 로컬에서 보기

```bash
npm install
npm run dev
```

`.env`가 없으면 **목업 모드**로 돌아가요. 편지는 브라우저 localStorage에만 저장되고, `/mailbox.html`은 비밀번호 아무거나 넣어도 열려요.

## Supabase 연결

1. [supabase.com](https://supabase.com)에서 프로젝트 생성
2. SQL Editor에 `supabase/schema.sql` 전체를 붙여넣고 실행
3. 우편함 비밀번호 정하기 (SQL Editor에서 '새 비밀번호'를 바꿔서 실행, 바꿀 때도 같은 줄)
   ```sql
   insert into public.mailbox_secret (id, hash) values (1, extensions.crypt(btrim('새 비밀번호'), extensions.gen_salt('bf')))
     on conflict (id) do update set hash = excluded.hash;
   ```
4. Project Settings → API Keys에서 URL과 **publishable(anon) key**를 `.env`에 넣기
   ```bash
   cp .env.example .env
   ```
   ⚠️ `service_role` / secret key는 절대 넣지 마세요. 브라우저에 그대로 노출돼요.

### 보안 구조

- 익명 사용자는 `letters`에 **INSERT만** 가능 (컬럼 권한 + RLS). 읽기·수정·삭제 불가
- 편지 읽기·읽음 표시·삭제는 `mailbox_*` 함수로만 가능하고, 함수마다 우편함 비밀번호를 확인 (DB에는 bcrypt 해시만 저장, 틀리면 1초 지연)
- 마을에 보이는 주민은 `village_residents()` 함수로만 공개: 닉네임·말버릇·캐릭터만 내려가고 편지 내용은 안 나감
- 길이·테마·캐릭터 크기는 DB 체크 제약으로 한 번 더 막음
- 캐릭터 JSON은 렌더 전에 화이트리스트(옵션 id, `#rrggbb` 색)로 정규화하고, 닉네임·본문은 이스케이프/텍스트로만 출력

## 배포 (GitHub Pages)

- `.env`가 있는 상태에서 `npm run deploy`를 실행하면 빌드 결과가 `gh-pages` 브랜치로 올라가고 GitHub Pages가 그 브랜치를 보여줘요.
- 편지 쓰는 곳: `https://s0ooo0k.github.io/hangbul-letters/`
- 우편함(항불장군 전용): `https://s0ooo0k.github.io/hangbul-letters/mailbox.html`
