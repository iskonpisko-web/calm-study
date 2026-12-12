"use client";
import { currentPlan } from "@/lib/session/engine";
import { useStore } from "./use-store";

export const usePlan = () => currentPlan(useStore());
