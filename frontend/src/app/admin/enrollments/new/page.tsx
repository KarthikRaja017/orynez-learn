"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, Check, RotateCcw, UserPlus } from "lucide-react";
import { api } from "@/lib/api";
import { courseImage } from "@/lib/images";
import { Shell, PageHeader } from "@/components/layout";
import { useToast } from "@/components/toast";
import {
  Avatar, Badge, Breadcrumbs, Button, ButtonLink, Card, ErrorState,
  FadeIn, FormActions, FormSection, SearchInput, Skeleton,
} from "@/components/ui";
import { EmptyCoursesArt, EmptyStudentsArt } from "@/components/illustrations";

/* eslint-disable @typescript-eslint/no-explicit-any */

function PickerList({
  items, selectedId, onSelect, emptyText, render,
}: {
  items: any[];
  selectedId: string;
  onSelect: (id: string) => void;
  emptyText: string;
  render: (item: any) => React.ReactNode;
}) {
  if (items.length === 0) {
    return <p className="rounded-2xl bg-paper px-4 py-6 text-center text-sm font-medium text-slate-500 ring-1 ring-inset ring-line">{emptyText}</p>;
  }
  return (
    <div role="listbox" className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
      {items.map((item) => {
        const selected = String(item.id) === selectedId;
        return (
          <button
            key={item.id} type="button" role="option" aria-selected={selected}
            onClick={() => onSelect(String(item.id))}
            className={`flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition ${
              selected
                ? "border-brand-300 bg-brand-50 ring-2 ring-brand-100"
                : "border-line bg-white hover:border-brand-200 hover:bg-brand-50/40"
            }`}
          >
            {render(item)}
            <span className={`ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition ${
              selected ? "bg-brand-gradient text-white shadow-glow" : "bg-slate-100 text-transparent"
            }`}>
              <Check className="h-3.5 w-3.5" />
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function NewEnrollmentPage() {
  const router = useRouter();
  const toast = useToast();
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [studentQ, setStudentQ] = useState("");
  const [courseQ, setCourseQ] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [enrolledCount, setEnrolledCount] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [s, c] = await Promise.all([
        api("/api/admin/students?per_page=100"),
        api("/api/admin/courses?per_page=100"),
      ]);
      setStudents(Array.isArray(s) ? s : []);
      setCourses(Array.isArray(c) ? c : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load students and courses");
    }
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const student = students.find((s) => String(s.id) === studentId);
  const course = courses.find((c) => String(c.id) === courseId);

  const filteredStudents = students.filter((s) =>
    [s.full_name, s.email, s.username].some((v) =>
      String(v || "").toLowerCase().includes(studentQ.trim().toLowerCase())));
  const filteredCourses = courses.filter((c) =>
    [c.title, c.category_name, c.instructor_name].some((v) =>
      String(v || "").toLowerCase().includes(courseQ.trim().toLowerCase())));

  async function enroll(stay: boolean) {
    const next: Record<string, string> = {};
    if (!studentId) next.student = "Choose a student to enroll.";
    if (!courseId) next.course = "Choose a course for this enrollment.";
    setErrors(next);
    if (Object.keys(next).length) {
      toast.error("Choose a student and a course first");
      return;
    }
    setSaving(true);
    try {
      await api("/api/admin/enrollments", {
        method: "POST",
        body: JSON.stringify({ student_id: studentId, course_id: courseId }),
      });
      toast.success("Enrolled successfully", `${student?.full_name} now has access to ${course?.title}.`);
      if (stay) {
        setEnrolledCount((n) => n + 1);
        setStudentId("");
        setStudentQ("");
      } else {
        router.push("/admin/enrollments");
      }
    } catch (e) {
      toast.error("Enrollment failed", e instanceof Error ? e.message : "Enrollment failed");
    }
    setSaving(false);
  }

  return (
    <Shell admin>
      <Breadcrumbs items={[
        { label: "Enrollments", href: "/admin/enrollments" },
        { label: "New enrollment" },
      ]} />
      <PageHeader
        eyebrow="People"
        title="New enrollment"
        subtitle="Pick a student and a course — access starts as soon as you enroll them."
      />

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <div aria-busy="true" aria-label="Loading students and courses" className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Skeleton className="h-96 w-full" /><Skeleton className="h-72 w-full" />
        </div>
      ) : students.length === 0 || courses.length === 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {students.length === 0 && (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white/60 px-6 py-10 text-center">
              <div className="mx-auto w-full max-w-[240px]"><EmptyStudentsArt className="w-full" /></div>
              <p className="mt-4 font-display text-lg font-bold text-slate-900">No students to enroll yet</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">Create a student account first, then come back to enroll them.</p>
              <div className="mt-5"><ButtonLink href="/admin/students/new"><UserPlus className="h-4 w-4" /> New student</ButtonLink></div>
            </div>
          )}
          {courses.length === 0 && (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white/60 px-6 py-10 text-center">
              <div className="mx-auto w-full max-w-[240px]"><EmptyCoursesArt className="w-full" /></div>
              <p className="mt-4 font-display text-lg font-bold text-slate-900">No courses to enroll in yet</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">Create a course first, then enroll students into it.</p>
              <div className="mt-5"><ButtonLink href="/admin/courses/new"><BookOpen className="h-4 w-4" /> New course</ButtonLink></div>
            </div>
          )}
        </div>
      ) : (
        <FadeIn>
          <form
            onSubmit={(e) => { e.preventDefault(); enroll(false); }}
            noValidate
            className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]"
          >
            <div className="min-w-0 space-y-6">
              <FormSection
                title={`1. Choose a student (${students.length})`}
                description="Search by name, email or username."
              >
                <SearchInput value={studentQ} onChange={setStudentQ} placeholder="Search students…" />
                {errors.student && <p role="alert" className="text-[13px] font-semibold text-rose-500">{errors.student}</p>}
                <PickerList
                  items={filteredStudents}
                  selectedId={studentId}
                  onSelect={(id) => { setStudentId(id); setErrors((er) => ({ ...er, student: "" })); }}
                  emptyText="No students match that search."
                  render={(s) => (
                    <>
                      <Avatar name={s.full_name} size={40} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-slate-800">{s.full_name}</span>
                        <span className="block truncate text-[13px] text-slate-500">{s.email}</span>
                      </span>
                      {s.active_enrollments !== undefined && (
                        <Badge tone={s.active_enrollments > 0 ? "violet" : "slate"}>{s.active_enrollments} active</Badge>
                      )}
                    </>
                  )}
                />
              </FormSection>

              <FormSection
                title={`2. Choose a course (${courses.length})`}
                description="Search by title, category or instructor."
              >
                <SearchInput value={courseQ} onChange={setCourseQ} placeholder="Search courses…" />
                {errors.course && <p role="alert" className="text-[13px] font-semibold text-rose-500">{errors.course}</p>}
                <PickerList
                  items={filteredCourses}
                  selectedId={courseId}
                  onSelect={(id) => { setCourseId(id); setErrors((er) => ({ ...er, course: "" })); }}
                  emptyText="No courses match that search."
                  render={(c) => (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={c.thumbnail_url || courseImage(c.id)} alt=""
                        onError={(e) => { e.currentTarget.src = courseImage(c.id); }}
                        className="h-11 w-16 shrink-0 rounded-xl object-cover ring-1 ring-line" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-slate-800">{c.title}</span>
                        <span className="block truncate text-[13px] text-slate-500">
                          {c.category_name || "Uncategorised"} · {c.instructor_name || "Instructor TBA"}
                        </span>
                      </span>
                      {c.status && (
                        <Badge tone={c.status === "Published" ? "green" : c.status === "Archived" ? "slate" : "amber"} dot>
                          {c.status}
                        </Badge>
                      )}
                    </>
                  )}
                />
              </FormSection>

              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <Button type="button" variant="secondary" loading={saving} disabled={!studentId || !courseId}
                  onClick={() => enroll(true)}>
                  <RotateCcw className="h-4 w-4" /> Enroll & add another
                </Button>
              </div>
              <FormActions
                onCancel={() => router.push("/admin/enrollments")}
                submitLabel="Enroll student"
                submitting={saving}
                disabled={!studentId || !courseId}
              />
            </div>

            <div className="space-y-4 lg:sticky lg:top-24">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-400">Enrollment summary</p>
              <Card className="p-5">
                {student ? (
                  <div className="flex items-center gap-3">
                    <Avatar name={student.full_name} size={44} />
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-800">{student.full_name}</p>
                      <p className="truncate text-sm text-slate-500">{student.email}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm font-medium text-slate-400">No student selected yet</p>
                )}
                <div className="my-4 flex items-center gap-3 text-slate-300">
                  <span className="h-px flex-1 bg-line" />
                  <ArrowRight className="h-4 w-4 text-brand-400" />
                  <span className="h-px flex-1 bg-line" />
                </div>
                {course ? (
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={course.thumbnail_url || courseImage(course.id)} alt=""
                      onError={(e) => { e.currentTarget.src = courseImage(course.id); }}
                      className="h-12 w-[72px] shrink-0 rounded-xl object-cover ring-1 ring-line" />
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-800">{course.title}</p>
                      <p className="truncate text-sm text-slate-500">
                        {course.chapter_count ?? "—"} chapters · {course.episode_count ?? "—"} episodes
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm font-medium text-slate-400">No course selected yet</p>
                )}
                {student && course && (
                  <p className="mt-5 rounded-xl bg-brand-50 px-3.5 py-3 text-sm font-medium leading-relaxed text-brand-800 ring-1 ring-inset ring-brand-100">
                    {student.full_name} will get immediate access to {course.title}.
                  </p>
                )}
                {enrolledCount > 0 && (
                  <p className="mt-3 text-sm font-semibold text-emerald-600" aria-live="polite">
                    {enrolledCount} enrollment{enrolledCount === 1 ? "" : "s"} created in this session.
                  </p>
                )}
              </Card>
            </div>
          </form>
        </FadeIn>
      )}
    </Shell>
  );
}
