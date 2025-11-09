interface Env {
  DEEPSEEK_API_KEY: string;
}

type GraphQLMessage = {
  role: 'user' | 'assistant' | 'system';
  content: string;
};

type GraphQLRequestBody = {
  query?: string;
  variables?: {
    question?: string;
    messages?: Array<Pick<GraphQLMessage, 'role' | 'content'>>;
  };
};

const corsHeaders: HeadersInit = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

const json = (payload: unknown, init?: ResponseInit) =>
  new Response(JSON.stringify(payload), {
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
    ...init,
  });

const buildPrompt = (
  question: string,
  history: GraphQLMessage[]
): GraphQLMessage[] => [
  { role: 'system', content: 'You are a helpful AI assistant.' },
  ...history,
  { role: 'user', content: question },
];

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== 'POST') {
      return new Response('GraphQL endpoint only accepts POST', {
        status: 405,
        headers: corsHeaders,
      });
    }

    let body: GraphQLRequestBody | undefined;
    try {
      body = (await request.json()) as GraphQLRequestBody;
    } catch {
      return json(
        { errors: [{ message: 'Invalid JSON body' }] },
        { status: 400 }
      );
    }

    const { query, variables } = body || {};

    if (!query || !query.includes('ask')) {
      return json(
        { errors: [{ message: 'Invalid GraphQL query' }] },
        { status: 400 }
      );
    }

    const question = variables?.question?.trim();
    const history = variables?.messages ?? [];

    if (!question) {
      return json(
        { errors: [{ message: 'Question is required' }] },
        { status: 400 }
      );
    }

    const deepSeekResponse = await fetch(
      'https://api.deepseek.com/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.DEEPSEEK_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: buildPrompt(question, history),
        }),
      }
    );

    if (!deepSeekResponse.ok) {
      const text = await deepSeekResponse.text();
      return json(
        {
          errors: [
            {
              message: `DeepSeek error: ${text || deepSeekResponse.statusText}`,
            },
          ],
        },
        { status: deepSeekResponse.status }
      );
    }

    const data = (await deepSeekResponse.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const reply = data?.choices?.[0]?.message?.content ?? '（无回复内容）';

    return json({ data: { ask: { reply } } });
  },
};
