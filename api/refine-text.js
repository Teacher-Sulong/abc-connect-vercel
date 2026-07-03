// API: /api/refine-text
// 기능: 사용자가 입력한 텍스트를 Claude AI로 다듬어주기

export default async function handler(req, res) {
  // CORS 헤더 설정
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  // OPTIONS 요청 처리 (브라우저가 자동으로 보냄)
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // POST 요청만 처리
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'POST 요청만 가능합니다' });
  }

  try {
    const { text } = req.body;
    
    if (!text || !text.trim()) {
      return res.status(400).json({ error: '다듬을 텍스트를 입력해주세요' });
    }

    // API 키 가져오기
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'API 키가 설정되지 않았습니다' });
    }

    const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6';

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
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: `다음 글을 원래 의미는 그대로 유지하면서 더 자연스럽고 매끄러운 문장으로 다듬어주세요. 없는 내용을 추가하지 마세요. 다듬은 결과 텍스트만 출력하고, 다른 설명이나 인사말은 붙이지 마세요.\n\n---\n${text}\n---`,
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
    const refined = data.content?.[0]?.text || '';

    if (!refined) {
      return res.status(500).json({ error: 'AI 응답이 비어있습니다' });
    }

    res.status(200).json({ refined });

  } catch (error) {
    console.error('[/api/refine-text] 오류:', error.message);
    res.status(500).json({ error: error.message });
  }
}
