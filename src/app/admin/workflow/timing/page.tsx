"use client";
import React from "react";
import { useAuthContext } from '@/contexts/AuthContext';
import { TimingManager } from '@/components/workflow-pages';

export default function Page() {
  const { user } = useAuthContext();
  return <TimingManager userId={user?.uid} />;
}
