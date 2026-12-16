"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { Shell, PageHeader } from "@/components/layout";
import { Breadcrumbs, ErrorState, FadeIn, Skeleton } from "@/components/ui";
import { CourseForm, CourseFormValues, courseToForm } from "@/components/course-form";
import { CoursesArt, Float } from "@/components/illustrations";

export default function EditCoursePage() {
  const { id } = useParams<{ id: string }>();
  const [initial, setInitial] = useState<CourseFormValues | null>(null);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    api(`/api/admin/courses/${id}`)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .then((c: any) => { setTitle(c.title || "Course"); setInitial(courseToForm(c)); })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load course"));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  return (
    <Shell admin>
      <Breadcrumbs items={[
        { label: "Courses", href: "/admin/courses" },
        { label: title || "Course", href: `/admin/courses/${id}` },
        { label: "Edit" },
      ]} />
      <PageHeader
        eyebrow="Content"
        title="Edit course"
        subtitle={title ? `Update the details for "${title}".` : "Update the course details."}
        actions={<Float className="hidden md:block"><CoursesArt className="w-32" /></Float>}
      />
      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !initial ? (
        <div className="space-y-5" aria-busy="true" aria-label="Loading course">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      ) : (
        <FadeIn>
          <CourseForm mode="edit" courseId={id} initial={initial} cancelHref={`/admin/courses/${id}`} />
        </FadeIn>
      )}
    </Shell>
  );
}
