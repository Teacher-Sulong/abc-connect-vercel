# 🎓 ABC Connect - Vercel 배포판

특수교육 대상 학생의 행동 중재 및 누적 기록 시스템을 Vercel에 배포하는 완전 가이드입니다.

---

## 📁 프로젝트 구조

```
abc-connect-vercel/
├── package.json              # 프로젝트 정보 및 의존성
├── vercel.json               # Vercel 배포 설정
├── .env.example              # 환경 변수 예시
├── README.md                 # 이 파일
├── api/
│   ├── generate-report.js    # ABC 분석 → 보고서 자동 생성 API
│   └── refine-text.js        # 텍스트 다듬기 API
└── public/
    └── index.html            # 프론트엔드 (사용자 인터페이스)
```

---

## 🚀 Vercel 배포 방법 (5단계)

### **1단계: GitHub 저장소 준비** (5분)

1. GitHub에서 **새 저장소 생성**: `abc-connect-vercel`
2. 이 폴더의 모든 파일을 **GitHub에 업로드**

#### 방법A: GitHub Desktop 사용 (초보자)
- GitHub Desktop 다운로드: https://desktop.github.com
- "Add" → "Create New Repository"
- 이 폴더 선택 → "Publish repository"

#### 방법B: Git 명령어 사용 (터미널)
```bash
cd abc-connect-vercel
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/당신의이름/abc-connect-vercel.git
git branch -M main
git push -u origin main
```

---

### **2단계: Claude API 키 발급** (2분)

1. https://console.anthropic.com/ 방문
2. **API Keys** 클릭
3. **Create Key** → API 키 복사 (🔐 안전하게 보관!)

---

### **3단계: Vercel 계정 연동** (3분)

1. https://vercel.com 방문
2. **Sign Up** → **"Continue with GitHub"**
3. GitHub 계정 연동 허용

---

### **4단계: Vercel에서 프로젝트 배포** (5분)

1. Vercel 대시보드: https://vercel.com/dashboard
2. **"Add New"** → **"Project"**
3. **"Import Git Repository"** → GitHub 선택
4. `abc-connect-vercel` 저장소 선택 → **"Import"**
5. **Environment Variables** 추가:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** (2단계에서 복사한 API 키)
   - **Add**
6. **Deploy** 클릭

⏳ **2-3분 기다리면 배포 완료!**

---

### **5단계: 배포된 앱 사용**

Vercel이 생성한 URL 방문 (예: `https://abc-connect-xyz.vercel.app`)

✅ **완료!** 이제 ABC Connect를 온라인에서 사용할 수 있습니다!

---

## ⚙️ 환경 변수 설정

Vercel에서 다음을 설정해야 합니다:

| 변수명 | 값 | 설명 |
|--------|-----|------|
| `ANTHROPIC_API_KEY` | `sk-ant-...` | Claude API 키 (필수) |
| `ANTHROPIC_MODEL` | `claude-sonnet-4-6` | 사용할 모델 (선택) |

### Vercel에서 설정하기
1. 프로젝트 클릭 → **Settings**
2. **Environment Variables** → **Add New**
3. 위 변수들 입력 → **Save**

---

## 🔧 API 엔드포인트

### 1. 텍스트 다듬기
```
POST /api/refine-text

요청:
{
  "text": "다듬을 글"
}

응답:
{
  "refined": "다듬어진 글"
}
```

### 2. ABC 분석 → 보고서 생성
```
POST /api/generate-report

요청:
{
  "student": "학생명",
  "domain": "관찰 영역",
  "abcA": "선행 사건",
  "abcB": "관찰 행동",
  "abcC": "교사 조치",
  "abcR": "최종 결과",
  "date": "관찰 일자",
  "time": "관찰 시간",
  "func": "행동 기능",
  "school": "학교명",
  "cls": "학급"
}

응답:
{
  "formattedLog": "행동 관찰 일지",
  "summaryAnalysis": "종합 분석",
  "parentCounselingScript": "학부모 상담 문자",
  "recommendation1_content": "권고안 1",
  "recommendation2_content": "권고안 2",
  "recommendation3_content": "권고안 3"
}
```

---

## ❓ 자주 묻는 질문

### Q: 배포 후 "API 키가 설정되지 않았습니다" 오류가 나요
**A:** Vercel Settings에서 `ANTHROPIC_API_KEY`를 추가했는지 확인하세요. 추가 후 프로젝트를 재배포하세요 (**Deployments** → 최신 배포 클릭 → **Redeploy**).

### Q: 로컬에서 테스트하고 싶어요
**A:** 로컬 테스트는 원본 프로젝트(backend/server.js)를 사용하세요:
```bash
cd backend
npm install
ANTHROPIC_API_KEY=your_key npm start
```

### Q: Vercel 무료 플랜으로 충분한가요?
**A:** 네! 무료 플랜으로 충분합니다:
- ✅ 배포 무제한
- ✅ 대역폭 월 100GB
- ⚠️ Claude API 비용은 별도 (소량 사용 시 월 $5 이내)

### Q: 프론트엔드를 수정하고 싶어요
**A:** `public/index.html`을 수정 후 GitHub에 push → Vercel이 자동으로 재배포합니다.

### Q: API를 수정하고 싶어요
**A:** `api/` 폴더의 파일 수정 후 GitHub에 push → 자동 재배포됩니다.

---

## 📞 트러블슈팅

| 문제 | 해결법 |
|------|--------|
| "Cannot find module 'express'" | `npm install` 실행 후 재배포 |
| CORS 오류 | 이미 수정됨 (api 파일들에 CORS 헤더 포함) |
| API 호출 실패 | Vercel 환경 변수 확인 |
| 화면이 깨짐 | 브라우저 캐시 지우기 (Ctrl+Shift+Delete) |

---

## 📚 참고 자료

- **Vercel 공식 문서:** https://vercel.com/docs
- **Claude API 문서:** https://docs.anthropic.com
- **ABC 분석 이론:** 행동 기능 분석 참고 자료

---

## 📝 버전 정보

- **ABC Connect:** 1.0.0
- **배포 플랫폼:** Vercel (Serverless Functions)
- **AI 모델:** Claude Sonnet 4.6
- **최종 업데이트:** 2026.07.03

---

**모든 단계를 완료했으신가요?** 🎉

이제 ABC Connect를 온라인에서 사용할 수 있습니다!
문제가 있으면 Vercel 대시보드의 **Logs** 탭에서 오류를 확인하세요.
