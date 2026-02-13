"use client";

import { notFound } from "next/navigation";

export default async function Page({ params }: { params: Promise<{ workspaceId: string }> }) {
  const { workspaceId } = await params;

  if (!workspaceId) {
    notFound();
  }

  return <div>Workspace: {workspaceId}</div>;
}
