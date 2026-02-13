"use client";
import React from "react";
import { useAuthContext } from '@/contexts/AuthContext';
import { PublishingManager } from '@/components/workflow-pages';

export default function Page() {
  const { user } = useAuthContext();
  return <PublishingManager userId={user?.uid} />;
}
