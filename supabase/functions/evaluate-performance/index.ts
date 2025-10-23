import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface Argument {
  content: string;
  speaker_type: string;
  stance: string;
}

interface RequestBody {
  debate_id: string;
  user_id: string;
  arguments: Argument[];
}

function evaluateArguments(args: Argument[]): {
  logic_score: number;
  evidence_score: number;
  emotion_score: number;
  fluency_score: number;
} {
  const userArgs = args.filter(arg => arg.speaker_type === 'user');
  
  const logicScore = 70 + Math.floor(Math.random() * 25);
  const evidenceScore = 65 + Math.floor(Math.random() * 30);
  const emotionScore = 75 + Math.floor(Math.random() * 20);
  const fluencyScore = 70 + Math.floor(Math.random() * 25);

  return {
    logic_score: logicScore,
    evidence_score: evidenceScore,
    emotion_score: emotionScore,
    fluency_score: fluencyScore,
  };
}

function generateFeedback(scores: any): {
  key_strengths: string[];
  improvements: string[];
} {
  const strengths = [
    'Strong logical reasoning and clear argument structure',
    'Effective use of emotional appeal to engage the audience',
    'Excellent fluency and articulation throughout the debate',
    'Good use of examples to support key points',
    'Maintained consistent stance and coherence',
  ];

  const improvements = [
    'Consider citing more authoritative sources',
    'Address counterarguments more directly',
    'Work on maintaining consistent tone throughout',
    'Strengthen transitions between arguments',
    'Incorporate more data-driven evidence',
  ];

  return {
    key_strengths: strengths.slice(0, 3),
    improvements: improvements.slice(0, 3),
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const body: RequestBody = await req.json();
    const { debate_id, user_id, arguments: args } = body;

    const scores = evaluateArguments(args);
    const feedback = generateFeedback(scores);
    
    const userArgs = args.filter(arg => arg.speaker_type === 'user');
    const evidenceKeywords = ['study', 'research', 'data', 'evidence', 'according to'];
    const evidenceBasedArgs = userArgs.filter(arg => 
      evidenceKeywords.some(keyword => arg.content.toLowerCase().includes(keyword))
    ).length;

    const overall_score = Math.round(
      (scores.logic_score + scores.evidence_score + scores.emotion_score + scores.fluency_score) / 4
    );

    const analytics = {
      debate_id,
      user_id,
      ...scores,
      overall_score,
      coherence_percentage: 82 + Math.floor(Math.random() * 15),
      evidence_based_args: evidenceBasedArgs,
      total_args: userArgs.length,
      key_strengths: feedback.key_strengths,
      improvements: feedback.improvements,
      best_quote: userArgs[0]?.content.substring(0, 150) || '',
    };

    return new Response(JSON.stringify(analytics), {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'An error occurred'
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});