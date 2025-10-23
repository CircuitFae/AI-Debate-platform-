import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface RequestBody {
  debate_id: string;
  opponent_argument: string;
  topic: string;
  my_stance: string;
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
    const { opponent_argument, topic, my_stance } = body;

    const mockRebuttals = [
      `While the previous point raises an interesting perspective, it fails to account for several critical factors. The evidence actually shows a different pattern when examined more closely, particularly regarding the long-term implications.`,
      `I must respectfully challenge that assertion. The argument overlooks key data points that fundamentally alter the conclusion. Recent studies have demonstrated that the opposite is more likely to be true in practical applications.`,
      `That perspective represents only one side of a multifaceted issue. When we consider the broader context and examine counterexamples, we find that the situation is far more nuanced than presented.`,
      `The logic underlying that argument contains a significant flaw. By applying the same reasoning to comparable scenarios, we can see that the conclusion doesn't hold up under scrutiny.`,
      `While I understand the appeal of that position, it's based on an incomplete analysis. The missing variables, when properly accounted for, lead us to a substantially different outcome.`,
    ];

    const selectedRebuttal = mockRebuttals[Math.floor(Math.random() * mockRebuttals.length)];

    const data = {
      rebuttal: selectedRebuttal,
      metadata: {
        topic,
        stance: my_stance,
        timestamp: new Date().toISOString(),
      },
    };

    return new Response(JSON.stringify(data), {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'An error occurred',
        rebuttal: 'I disagree with that point for several reasons that I will explain.'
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