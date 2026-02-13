"use client";
import React from "react";
import { useAuthContext } from '@/contexts/AuthContext';
import { ImageManager } from '@/components/workflow-pages';

export default function Page() {
  const { user } = useAuthContext();
  return <ImageManager userId={user?.uid} />;
}
