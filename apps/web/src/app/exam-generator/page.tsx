"use client";

import React from "react";

export default function ExamGeneratorRedirectPage() {
  React.useEffect(() => {
    window.location.replace("/cbse-studio");
  }, []);

  return (
    <div className="min-h-screen bg-[#040914] text-slate-200 flex items-center justify-center text-sm">
      Redirecting to CBSE Studio...
    </div>
  );
}
