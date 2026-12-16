"use client";
import { Shell, PageHeader } from "@/components/layout";
import { Breadcrumbs, FadeIn } from "@/components/ui";
import { CourseForm, EMPTY_COURSE } from "@/components/course-form";
import { CoursesArt, Float } from "@/components/illustrations";

export default function NewCoursePage() {
  return (
    <Shell admin>
      <Breadcrumbs items={[
        { label: "Courses", href: "/admin/courses" },
        { label: "New course" },
      ]} />
      <PageHeader
        eyebrow="Content"
        title="New course"
        subtitle="Set up the course details first — you will add chapters and episodes in the builder right after."
        actions={<Float className="hidden md:block"><CoursesArt className="w-32" /></Float>}
      />
      <FadeIn>
        <CourseForm mode="create" initial={EMPTY_COURSE} cancelHref="/admin/courses" />
      </FadeIn>
    </Shell>
  );
}
