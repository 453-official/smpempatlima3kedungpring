import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";
import { pushToUsers } from "@/lib/push";

/**
 * Kuis siswa Fase 2: daftar soal disajikan TANPA kunci jawaban, dan penilaian
 * dihitung di server (jawaban benar tidak pernah dikirim ke browser).
 * Hasil tersimpan ke quiz_attempts + satu baris grades (kind=kuis).
 */
type RawQuestion = { q?: unknown; options?: unknown; answer?: unknown };

function sanitize(questions: unknown) {
  const list = Array.isArray(questions) ? (questions as RawQuestion[]) : [];
  return list
    .map((item) => ({
      q: typeof item?.q === "string" ? item.q : "",
      options: Array.isArray(item?.options) ? (item.options as unknown[]).map((o) => String(o ?? "")) : [],
      answer: typeof item?.answer === "number" ? item.answer : 0,
    }))
    .filter((item) => item.q && item.options.length >= 2);
}

async function studentContext() {
  const userSb = await createServerSupabase();
  if (!userSb) return { error: NextResponse.json({ error: "Supabase belum dikonfigurasi." }, { status: 503 }) };
  const { data: { user } } = await userSb.auth.getUser();
  if (!user) return { error: NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 }) };
  const { data: profile } = await userSb.from("profiles").select("student_id,active,master_ref_type,master_ref_id").eq("id", user.id).maybeSingle();
  const prof = profile as { student_id?: string; master_ref_type?: string; master_ref_id?: string } | null;
  const studentId = prof?.student_id ?? ((prof?.master_ref_type === "student" || prof?.master_ref_type === "alumni") ? (prof.master_ref_id ?? null) : null);
  if (!studentId || (profile as { active?: boolean } | null)?.active === false) {
    return { error: NextResponse.json({ error: "Akun ini belum tertaut ke data siswa." }, { status: 403 }) };
  }
  const sb = createAdminSupabase();
  if (!sb) return { error: NextResponse.json({ error: "Supabase belum dikonfigurasi." }, { status: 503 }) };
  const { data: stu } = await sb.from("students").select("id,class_id").eq("id", studentId).maybeSingle();
  return { sb, studentId, classId: (stu as { class_id?: string } | null)?.class_id ?? null };
}

export async function GET() {
  const ctx = await studentContext();
  if (ctx.error) return ctx.error;
  const { sb, studentId, classId } = ctx;
  if (!classId) return NextResponse.json({ quizzes: [], attempts: [] });
  const [{ data: quizzes }, { data: attempts }] = await Promise.all([
    sb.from("quizzes").select("id,title,subject,questions,created_at").eq("class_id", classId).order("created_at", { ascending: false }),
    sb.from("quiz_attempts").select("id,quiz_id,score,correct_count,total_count,submitted_at").eq("student_id", studentId).order("submitted_at", { ascending: false }),
  ]);
  return NextResponse.json({
    quizzes: ((quizzes ?? []) as { id: string; title: string; subject: string | null; questions: unknown; created_at: string | null }[]).map((q) => ({
      id: q.id,
      title: q.title,
      subject: q.subject,
      createdAt: q.created_at,
      questions: sanitize(q.questions).map(({ q: question, options }) => ({ q: question, options })),
    })),
    attempts: attempts ?? [],
  });
}

export async function POST(req: Request) {
  const ctx = await studentContext();
  if (ctx.error) return ctx.error;
  const { sb, studentId, classId } = ctx;

  let body: { quizId?: string; answers?: unknown };
  try { body = (await req.json()) as typeof body; }
  catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }

  const quizId = String(body.quizId ?? "");
  const answers = Array.isArray(body.answers) ? (body.answers as unknown[]).map((a) => Number(a)) : [];
  if (!quizId) return NextResponse.json({ error: "Kuis tidak ditemukan." }, { status: 400 });

  const { data: quiz } = await sb.from("quizzes").select("id,title,subject,class_id,questions,created_by").eq("id", quizId).maybeSingle();
  if (!quiz || (classId && String((quiz as { class_id?: string }).class_id ?? "") !== classId)) {
    return NextResponse.json({ error: "Kuis tidak tersedia untuk kelas Anda." }, { status: 403 });
  }
  const questions = sanitize((quiz as { questions: unknown }).questions);
  if (questions.length === 0) return NextResponse.json({ error: "Soal kuis belum tersedia." }, { status: 400 });

  let correct = 0;
  questions.forEach((item, i) => { if (answers[i] === item.answer) correct += 1; });
  const score = Math.round((correct / questions.length) * 100);

  const { error: attErr } = await sb.from("quiz_attempts").insert({
    quiz_id: quizId,
    student_id: studentId,
    score,
    correct_count: correct,
    total_count: questions.length,
    answers: questions.map((_, i) => (Number.isInteger(answers[i]) ? answers[i] : -1)),
  });
  if (attErr) return NextResponse.json({ error: attErr.message }, { status: 500 });

  const qRow = quiz as { title: string; subject: string | null; created_by: string | null };
  const { error: gradeErr } = await sb.from("grades").insert({
    student_id: studentId,
    subject: qRow.subject ?? "-",
    title: qRow.title,
    kind: "kuis",
    score,
    max_score: 100,
    date: new Date().toISOString().slice(0, 10),
    recorded_by: qRow.created_by ?? null,
  });
  if (gradeErr) return NextResponse.json({ error: gradeErr.message }, { status: 500 });

  if (qRow.created_by) {
    const { data: stuRow } = await sb.from("students").select("name").eq("id", studentId).maybeSingle();
    await pushToUsers(sb, [qRow.created_by], {
      title: "Kuis selesai dikerjakan",
      body: `${String((stuRow as { name?: string } | null)?.name ?? "Siswa")} menyelesaikan "${qRow.title}" — nilai ${score}.`,
      url: "/guru/kuis",
      tag: `quiz-${quizId}`,
    });
  }

  return NextResponse.json({ ok: true, score, correctCount: correct, totalCount: questions.length });
}
