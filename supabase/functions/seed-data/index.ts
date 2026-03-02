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

    const passwordHash = await hashPassword('password123');

    const { data: existingUsers } = await supabase
      .from('users')
      .select('id')
      .limit(1);

    if (existingUsers && existingUsers.length > 0) {
      return new Response(
        JSON.stringify({ success: false, message: 'Data already seeded' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { data: teacher } = await supabase
      .from('users')
      .insert({
        email: 'prof@iris.com',
        username: 'prof',
        password_hash: passwordHash,
        role: 'teacher',
        full_name: 'Professeur Martin',
      })
      .select()
      .single();

    const { data: student } = await supabase
      .from('users')
      .insert({
        email: 'etudiant@iris.com',
        username: 'etudiant',
        password_hash: passwordHash,
        role: 'student',
        full_name: 'Marie Dupont',
      })
      .select()
      .single();

    const startTime = new Date();
    startTime.setHours(startTime.getHours() - 1);
    const endTime = new Date();
    endTime.setDate(endTime.getDate() + 7);

    const { data: exam1 } = await supabase
      .from('exams')
      .insert({
        title: 'Examen de Mathématiques',
        description: 'Examen portant sur les probabilités et statistiques',
        duration_minutes: 60,
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        pass_percentage: 60,
        show_answers: true,
        show_feedback: true,
        created_by: teacher!.id,
      })
      .select()
      .single();

    const { data: exam2 } = await supabase
      .from('exams')
      .insert({
        title: 'Histoire de France',
        description: 'Révolution française et Napoléon Bonaparte',
        duration_minutes: 45,
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        pass_percentage: 50,
        show_answers: true,
        show_feedback: true,
        created_by: teacher!.id,
      })
      .select()
      .single();

    await supabase.from('questions').insert([
      {
        exam_id: exam1!.id,
        question_text: 'Quelle est la probabilité d\'obtenir un 6 en lançant un dé équilibré ?',
        question_type: 'single_choice',
        points: 5,
        order_index: 1,
      },
      {
        exam_id: exam1!.id,
        question_text: 'La moyenne arithmétique de 5, 10, 15 est 10.',
        question_type: 'true_false',
        points: 3,
        order_index: 2,
      },
      {
        exam_id: exam1!.id,
        question_text: 'Quelles sont les mesures de tendance centrale ?',
        question_type: 'multiple_choice',
        points: 4,
        order_index: 3,
      },
      {
        exam_id: exam2!.id,
        question_text: 'En quelle année a commencé la Révolution française ?',
        question_type: 'single_choice',
        points: 5,
        order_index: 1,
      },
      {
        exam_id: exam2!.id,
        question_text: 'Napoléon Bonaparte était empereur de France.',
        question_type: 'true_false',
        points: 3,
        order_index: 2,
      },
    ]);

    const { data: questions } = await supabase
      .from('questions')
      .select('*')
      .in('exam_id', [exam1!.id, exam2!.id]);

    const q1 = questions?.find(q => q.order_index === 1 && q.exam_id === exam1!.id);
    const q2 = questions?.find(q => q.order_index === 2 && q.exam_id === exam1!.id);
    const q3 = questions?.find(q => q.order_index === 3 && q.exam_id === exam1!.id);
    const q4 = questions?.find(q => q.order_index === 1 && q.exam_id === exam2!.id);
    const q5 = questions?.find(q => q.order_index === 2 && q.exam_id === exam2!.id);

    await supabase.from('question_options').insert([
      { question_id: q1!.id, option_text: '1/2', is_correct: false, order_index: 1 },
      { question_id: q1!.id, option_text: '1/6', is_correct: true, order_index: 2 },
      { question_id: q1!.id, option_text: '1/3', is_correct: false, order_index: 3 },
      { question_id: q1!.id, option_text: '1/4', is_correct: false, order_index: 4 },

      { question_id: q2!.id, option_text: 'Vrai', is_correct: true, order_index: 1 },
      { question_id: q2!.id, option_text: 'Faux', is_correct: false, order_index: 2 },

      { question_id: q3!.id, option_text: 'Moyenne', is_correct: true, order_index: 1 },
      { question_id: q3!.id, option_text: 'Médiane', is_correct: true, order_index: 2 },
      { question_id: q3!.id, option_text: 'Mode', is_correct: true, order_index: 3 },
      { question_id: q3!.id, option_text: 'Variance', is_correct: false, order_index: 4 },

      { question_id: q4!.id, option_text: '1789', is_correct: true, order_index: 1 },
      { question_id: q4!.id, option_text: '1792', is_correct: false, order_index: 2 },
      { question_id: q4!.id, option_text: '1804', is_correct: false, order_index: 3 },
      { question_id: q4!.id, option_text: '1815', is_correct: false, order_index: 4 },

      { question_id: q5!.id, option_text: 'Vrai', is_correct: true, order_index: 1 },
      { question_id: q5!.id, option_text: 'Faux', is_correct: false, order_index: 2 },
    ]);

    await supabase.from('student_exams').insert([
      {
        student_id: student!.id,
        exam_id: exam1!.id,
        status: 'assigned',
      },
      {
        student_id: student!.id,
        exam_id: exam2!.id,
        status: 'assigned',
      },
    ]);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Sample data seeded successfully',
        credentials: {
          teacher: { email: 'prof@iris.com', username: 'prof', password: 'password123' },
          student: { email: 'etudiant@iris.com', username: 'etudiant', password: 'password123' },
        },
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Seed error:', error);
    return new Response(
      JSON.stringify({ success: false, message: 'Internal server error', error: String(error) }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
