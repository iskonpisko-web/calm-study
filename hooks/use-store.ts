"use client";
import { useSyncExternalStore } from "react";
import { getServerState, getState, subscribe } from "@/lib/storage/store";

export const useStore = () => useSyncExternalStore(subscribe, getState, getServerState);

const noop = () => () => {};
// False during server render and hydration, so saved data never causes a mismatch.
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);
