# 나의 주식 투자 노트

개인용 한국·미국 주식 관리 웹앱의 첫 버전입니다.

## 현재 기능
- 이메일/비밀번호 회원가입 및 로그인 (Supabase Auth)
- 관심종목 추가·삭제
- 매수·매도 거래 기록 추가·삭제
- 사용자별 데이터 분리 (Supabase RLS 정책 사용)
- PC·모바일 반응형 화면

## 아직 포함되지 않은 기능
- 실시간 시세 및 재무지표 자동 수집
- PER/PBR/ROE 자동 계산 및 분석 신호
- 실제 증권사 주문 및 자동매매

## Vercel 배포
1. 이 폴더의 파일을 GitHub 저장소에 업로드합니다.
2. Vercel에서 Add New → Project를 선택하고 해당 GitHub 저장소를 Import합니다.
3. Framework Preset은 Vite로 설정합니다.
4. Environment Variables에 아래 두 값을 등록합니다.
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy를 누릅니다.

Supabase 값은 Project Settings → API에서 확인합니다. `service_role` 또는 `secret` 키는 절대 사용하지 마세요.

## Supabase 인증 설정
Supabase → Authentication → URL Configuration에서:
- Site URL: 배포 후 받은 Vercel 주소
- Redirect URLs: 배포 후 받은 Vercel 주소와 `https://*.vercel.app/**`

처음에는 이메일 인증을 켜두는 것이 안전합니다.
