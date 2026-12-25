"use client";

import { useContext, useId } from "react";
import { Attention } from "./film-field";
import "./service-kit.css";

// Small parts the service pages share: the arrow and the attention slot. The rest is in service-system.

export const cgiHref = "/services/3d-modellering";
export function Arrow() { return <svg className="sx-arrow" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.6" /></svg>; }
/** Each picture claims its own attention slot, so only the most visible one on screen moves. */
export function useSlot() { const slot = useId(); return { slot, active: useContext(Attention) === slot }; }
