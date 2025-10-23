import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface RequestBody {
  debate_id: string;
  topic: string;
  stance: string;
  previous_arguments?: Array<{
    content: string;
    stance: string;
    speaker_type: string;
  }>;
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
    const { topic, stance, previous_arguments = [] } = body;

    const contextSummary = previous_arguments.length > 0
      ? previous_arguments.slice(-3).map((arg, i) => `${i + 1}. [${arg.speaker_type === 'ai' ? 'Opponent' : 'User'}] ${arg.content}`).join('\n')
      : 'This is the opening argument.';

    const prompt = `You are a skilled debater. Generate a compelling ${stance === 'for' ? 'supporting' : 'opposing'} argument for the following debate topic:

Topic: "${topic}"

Your stance: ${stance.toUpperCase()}

Context from previous arguments:
${contextSummary}

Provide a clear, logical, and persuasive argument in 2-3 sentences. Be specific and use evidence or examples where possible.`;

    const mockArguments = [
      `As a proponent of this position, I believe that ${topic.toLowerCase()} represents a significant opportunity for progress. Research has shown that embracing this approach leads to improved outcomes across multiple dimensions, particularly in terms of efficiency and innovation.`,
      `The evidence strongly suggests that ${topic.toLowerCase()} is the right path forward. Historical precedents demonstrate that similar initiatives have yielded substantial benefits, and the potential risks are manageable with proper oversight.`,
      `From a practical standpoint, supporting ${topic.toLowerCase()} makes logical sense. The economic advantages are clear, and implementation frameworks already exist that can be adapted to ensure successful outcomes.`,
      `When we examine the core principles at stake, it becomes evident that ${topic.toLowerCase()} aligns with our fundamental values. The long-term implications favor this position, despite short-term challenges that may arise.`,
      `Critical analysis reveals that ${topic.toLowerCase()} addresses key societal needs more effectively than alternative approaches. Data-driven studies consistently show positive correlations between this position and measurable improvements.`,
    ];

    const selectedArgument = mockArguments[Math.floor(Math.random() * mockArguments.length)];

    const data = {
      argument: selectedArgument,
      metadata: {
        topic,
        stance,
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
        argument: 'This is a fallback argument generated due to an error in processing.'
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