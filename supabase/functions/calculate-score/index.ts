import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { student_exam_id } = await req.json();

    if (!student_exam_id) {
      return new Response(
        JSON.stringify({ success: false, message: 'Missing student_exam_id' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { data: studentExam, error: examError } = await supabase
      .from('student_exams')
      .select('*, exam:exams(*)')
      .eq('id', student_exam_id)
      .single();

    if (examError || !studentExam) {
      return new Response(
        JSON.stringify({ success: false, message: 'Exam not found' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { data: questions, error: questionsError } = await supabase
      .from('questions')
      .select('*, options:question_options(*)')
      .eq('exam_id', studentExam.exam_id);

    if (questionsError || !questions) {
      return new Response(
        JSON.stringify({ success: false, message: 'Questions not found' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { data: answers, error: answersError } = await supabase
      .from('student_answers')
      .select('*')
      .eq('student_exam_id', student_exam_id);

    if (answersError) {
      return new Response(
        JSON.stringify({ success: false, message: 'Answers not found' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    let totalScore = 0;
    let maxScore = 0;

    for (const question of questions) {
      maxScore += question.points;

      const answer = answers?.find((a: any) => a.question_id === question.id);
      if (!answer) continue;

      let isCorrect = false;
      let pointsEarned = 0;

      if (question.question_type === 'single_choice' || question.question_type === 'true_false') {
        const correctOption = question.options.find((o: any) => o.is_correct);
        if (correctOption && answer.selected_option_ids?.includes(correctOption.id)) {
          isCorrect = true;
          pointsEarned = question.points;
        }
      } else if (question.question_type === 'multiple_choice') {
        const correctOptionIds = question.options
          .filter((o: any) => o.is_correct)
          .map((o: any) => o.id);
        
        const selectedIds = answer.selected_option_ids || [];
        
        if (
          correctOptionIds.length === selectedIds.length &&
          correctOptionIds.every((id: string) => selectedIds.includes(id))
        ) {
          isCorrect = true;
          pointsEarned = question.points;
        }
      } else if (question.question_type === 'short_text') {
        pointsEarned = 0;
      }

      totalScore += pointsEarned;

      await supabase
        .from('student_answers')
        .update({
          is_correct: isCorrect,
          points_earned: pointsEarned,
          updated_at: new Date().toISOString(),
        })
        .eq('id', answer.id);
    }

    await supabase
      .from('student_exams')
      .update({
        score: totalScore,
        max_score: maxScore,
        updated_at: new Date().toISOString(),
      })
      .eq('id', student_exam_id);

    return new Response(
      JSON.stringify({
        success: true,
        score: totalScore,
        max_score: maxScore,
        percentage: Math.round((totalScore / maxScore) * 100),
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Score calculation error:', error);
    return new Response(
      JSON.stringify({ success: false, message: 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
