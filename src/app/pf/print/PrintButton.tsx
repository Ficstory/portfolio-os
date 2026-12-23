"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return <button type="button" onClick={() => window.print()}>
    <Printer aria-hidden="true" size={18} /> 인쇄 / PDF 저장
  </button>;
}
