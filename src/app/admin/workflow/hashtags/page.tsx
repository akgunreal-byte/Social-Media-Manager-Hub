"use client";
import React from "react";
import { useAuthContext } from '@/contexts/AuthContext';
import { HashtagManager } from '@/components/workflow-pages';

export default function Page() {
  const { user } = useAuthContext();
  return <HashtagManager userId={user?.uid} />;
}
