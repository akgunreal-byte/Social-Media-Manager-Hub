"use client";

import { useParams } from "next/navigation";
import ArticleManager from "@/components/workflow-pages/ArticleManager";

export default function ArticleManagerRoute() {
  const { id } = useParams();

  if (!id) {
    return <div style={{ padding: 40 }}>Workspace not found</div>;
  }

  return <ArticleManager userId={id as string} />;
}
