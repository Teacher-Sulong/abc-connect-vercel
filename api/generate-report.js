// API: /api/generate-report
// 기능: ABC 분석을 바탕으로 행동 관찰 일지 3종(서술, 상담문, 권고안) 자동 생성

export default async function handler(req, res) {
  // CORS 헤더 설정
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  // OPTIONS 요청 처리
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // POST 요청만 처리
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'POST 요청만 가능합니다' });
  }

  try {
    const ctx = req.body;
    
    // 필수 필드 확인
    const required = ['student', 'domain', 'abcA', 'abcB', 'abcC', 'abcR'];
    for (const key of required) {
      if (!ctx[key] || !ctx[key].toString().trim()) {
        return res.status(400).json({ error: `${key} 값이 필요합니다` });
      }
    }

    // API 키 가져오기
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'API 키가 설정되지 않았습니다' });
    }

    const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6';

    // 프롬프트 생성
    const prompt = buildReportPrompt(ctx);

    // Claude API 호출
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 2200,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    });

    // 오류 처리
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMsg = errorData.error?.message || `Claude API 오류 (${response.status})`;
      return res.status(response.status).json({ error: errorMsg });
    }

    // 응답 파싱
    const data = await response.json();
    const responseText = data.content?.[0]?.text || '';

    if (!responseText) {
      return res.status(500).json({ error: 'AI 응답이 비어있습니다' });
    }

    // JSON 추출 및 파싱
    let parsed;
    try {
      // JSON 부분 추출
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return res.status(500).json({ error: 'AI 응답에서 JSON을 찾을 수 없습니다' });
      }
      parsed = JSON.parse(jsonMatch[0]);
    } catch (parseErr) {
      console.error('[/api/generate-report] JSON 파싱 오류:', parseErr.message);
      return res.status(500).json({ error: `JSON 파싱 오류: ${parseErr.message}` });
    }

    res.status(200).json(parsed);

  } catch (error) {
    console.error('[/api/generate-report] 오류:', error.message);
    res.status(500).json({ error: error.message });
  }
}

/**
 * ABC 분석을 바탕으로 Claude에 보낼 프롬프트 생성
 */
function buildReportPrompt(ctx) {
  return `당신은 15년 경력의 특수교육 행동중재 전문가이자 학급 담임교사입니다. 아래 사실 관계만을 근거로, 실제 학교 현장에서 쓰이는 자연스러운 행동 관찰·상담 일지를 작성해주세요.

[기본 상황 정보]
- 학생명: ${ctx.student}
- 관찰 일자/시간대: ${ctx.date || ''} ${ctx.time || ''}
- 관찰 영역: ${ctx.domain}
- 선행 사건 (A): "${ctx.abcA}"
- 관찰 행동 (B): "${ctx.abcB}"
- 교사 조치 (C): "${ctx.abcC}"
- 최종 결과 (R): "${ctx.abcR}"
- 행동 기능 추정: ${ctx.func || ''} (내부 참고용 - 보호자 안내문에는 절대 노출 금지)
- 교사 소속 학교: ${ctx.school || ''}
- 교사 담당 학급반: ${ctx.cls || ''}

아래 6가지 요소를 작성하되, 반드시 다음 원칙을 지켜주세요:
1. **가장 중요한 원칙**: A/B/C/R에 실제로 적힌 내용 외에 새로운 행동·조치·결과를 지어내지 마세요. 이미 있는 문장을 더 자연스럽고 상세한 문장으로 "바꿔 쓰는" 것만 허용됩니다.
2. formattedLog는 이미 [관찰 영역]에 명시된 행동 유형 이름을 본문에서 다시 나열하지 마세요(예: "~에 해당하는 행동이 관찰됨" 같은 표현 금지). "즉각 행동 양상을 소리내어 제지하고" "냉각 진정 대기 수칙" 같은 과장되거나 어색한 상투어도 쓰지 마세요. 전문 용어를 나열하지 말고, 실제 교사가 그날 있었던 일을 편하게 풀어 쓰듯 자연스러운 문장으로 서술하세요. 3~4개 문단, 300자 이상 분량.
3. summaryAnalysis: formattedLog와는 별도로, 이 사건이 어떤 기능(회피/관심/감각/실물/통제)과 관련되는지, 향후 어떤 지도가 필요한지에 대한 종합 분석을 2~3문장으로 작성하세요. (이 내용은 화면에서 별도 "종합분석결과" 탭에 표시됩니다.)
4. parentCounselingScript는 보호자가 받아도 자연스러운 실제 문자 메시지여야 합니다:
   - "Level", "강도", "행동 기능", "물리적 공격행동" 같은 임상·행정 용어를 쓰지 말고 쉬운 일상어로 풀어 쓰세요.
   - 학생 이름은 성을 빼고 이름만 다정하게 사용하세요.
   - "안녕하세요, ${ctx.school || ''} ${ctx.cls || ''}입니다." 로 시작하되 이모지는 쓰지 마세요.
   - 사안의 심각도에 맞는 안내를 알아서 판단해 넣으세요: 심각한 사안(다른 사람이 다칠 뻔했거나 위험한 행동)이었다면 가정에서도 함께 지도해달라는 협조 요청을 명확히 담고, 가벼운 사안이었다면 부드럽게 안심시키는 톤으로 마무리하세요. "오늘 하루 애쓴 것에 따뜻한 말 한마디" 같은 문구는 공격/위험 행동에는 어울리지 않으니 상황에 맞게 판단하세요.
   - 마지막은 자연스러운 인사로 마무리하세요.
5. recommendation1/2/3은 각각 최소 4~5문장, 이 학생의 구체적 상황과 직접 연결지어 서술하고, 핵심 실행 방법 1~2군데를 **이렇게** 별표 두 개로 감싸 강조하세요.

어떠한 추가 설명도 하지 말고 반드시 오직 유효한 JSON 문자열로만 응답하세요. 마크다운 코드펜스(백틱)를 포함하지 마세요.

JSON Schema:
{
  "formattedLog": "위 지침 1~2를 따른 3~4문단 서술 (종합분석 내용은 여기 포함하지 말 것)",
  "summaryAnalysis": "위 지침 3을 따른 2~3문장 종합분석",
  "parentCounselingScript": "위 지침 4를 따른 실제 문자 메시지",
  "recommendation1_content": "추천 1 - 선행 자극 예방 및 조절",
  "recommendation2_content": "추천 2 - 차별 강화 대체행동 교수 전략",
  "recommendation3_content": "추천 3 - 후속 결과 조절 및 보상 연계"
}`;
}
