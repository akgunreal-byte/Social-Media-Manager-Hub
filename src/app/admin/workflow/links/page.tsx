"use client";
import React from "react";
import { useAuthContext } from '@/contexts/AuthContext';
import { LinkManager } from '@/components/workflow-pages';

export default function Page() {
  const { user } = useAuthContext();
  return <LinkManager userId={user?.uid} />;
}
