"use client";

import React from "react";

export interface QuestionAnnotation {
  id: string;
  pageIndex: number;
  qLabel: string;
  topic: string;
  awarded: number;
  maxMarks: number;
  status: "CORRECT" | "PARTIAL" | "WRONG";
  mistakeText?: string;
  remark: string;
  correctExplanation: string;
  xPct: number;
  yPct: number;
}

export interface SheetPage {
  pageNumber: number;
  fileName: string;
  mimeType: string;
  dataUrl: string;
}

export interface SharedQuestionPaper {
  key: string;
  className: string;
  subject: string;
  examType: string;
  paperSlot: 1 | 2;
  fileName: string;
  mimeType: string;
  base64: string;
  solutionText: string;
  totalMarks?: number;
  updatedAt: string;
}

export interface CheckedSheetRecord {
  id: string;
  studentName: string;
  rollNo: string;
  className: string;
  section: string;
  subject: string;
  examType: string;
  paperSlot: 1 | 2;
  testTitle: string;
  checkedAt: string;
  pages: SheetPage[];
  annotations: QuestionAnnotation[];
}

const ALL_CLASSES = [
  "Nursery", "LKG", "UKG",
  "Class 1", "Class 2", "Class 3", "Class 4", "Class 5",
  "Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12",
];

const SUBJECTS_BY_CLASS: Record<string, string[]> = {
  Nursery: ["English", "Hindi", "Mathematics", "EVS / GK", "Drawing & Craft"],
  LKG: ["English", "Hindi", "Mathematics", "EVS / GK", "Drawing & Craft"],
  UKG: ["English", "Hindi", "Mathematics", "EVS / GK", "Drawing & Craft"],
  "Class 1": ["English", "Hindi", "Mathematics", "EVS", "Computer", "GK"],
  "Class 2": ["English", "Hindi", "Mathematics", "EVS", "Computer", "GK"],
  "Class 3": ["English", "Hindi", "Mathematics", "EVS", "Computer", "GK"],
  "Class 4": ["English", "Hindi", "Mathematics", "EVS", "Computer", "GK"],
  "Class 5": ["English", "Hindi", "Mathematics", "EVS", "Computer", "GK"],
  "Class 6": ["English", "Hindi", "Sanskrit", "Mathematics", "Science", "Social Science", "Computer / IT"],
  "Class 7": ["English", "Hindi", "Sanskrit", "Mathematics", "Science", "Social Science", "Computer / IT"],
  "Class 8": ["English", "Hindi", "Sanskrit", "Mathematics", "Science", "Social Science", "Computer / IT"],
  "Class 9": ["English", "Hindi", "Sanskrit", "Mathematics", "Science", "Social Science", "Information Technology (Code 402)", "Artificial Intelligence (Code 417)"],
  "Class 10": ["Information Technology (Code 402)", "Artificial Intelligence (Code 417)", "Mathematics (Standard)", "Mathematics (Basic)", "Science", "Social Science", "English Language & Lit.", "Hindi Course A", "Hindi Course B", "Sanskrit"],
  "Class 11": ["Computer Science (Code 083)", "Informatics Practices (Code 065)", "Physical Education (Code 048)", "Yoga (Code 841)", "Physics", "Chemistry", "Mathematics", "Biology", "Accountancy (Code 055)", "Business Studies", "Economics", "English Core", "Hindi Core"],
  "Class 12": ["Computer Science (Code 083)", "Informatics Practices (Code 065)", "Physical Education (Code 048)", "Yoga (Code 841)", "Physics", "Chemistry", "Mathematics", "Biology", "Accountancy (Code 055)", "Business Studies", "Economics", "English Core", "Hindi Core"],
};

const EXAM_TYPES = [
  "Unit Test 1",
  "Unit Test 2",
  "P.A. 1",
  "P.A. 2",
  "Half Yearly",
  "Pre-Board",
  "Annual Exam",
];

const SECTIONS = ["A", "B", "C", "D"];
const SHEETS_KEY = "devgyan_real_multipage_sheets_v4";
const PAPERS_KEY = "devgyan_shared_question_papers_v4";

async function renderRedPenSheetCanvas(
  baseDataUrl: string,
  scoreText: string,
  pageSubtotalText: string,
  isFrontSheet: boolean,
  annotations: QuestionAnnotation[],
  showExplanations: boolean
): Promise<string> {
  if (!baseDataUrl || !baseDataUrl.startsWith("data:image/")) return baseDataUrl;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const srcW = img.naturalWidth || 1000;
      const srcH = img.naturalHeight || 1400;
      // Auto-arrange landscape/sideways sheets upright (portrait)
      const rotate90 = srcW > srcH * 1.15;
      const w = rotate90 ? srcH : srcW;
      const h = rotate90 ? srcW : srcH;

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(baseDataUrl);

      if (rotate90) {
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.drawImage(img, -srcW / 2, -srcH / 2, srcW, srcH);
        ctx.restore();
      } else {
        ctx.drawImage(img, 0, 0, w, h);
      }

      // Page subtotal badge at top-left
      const badgeH = Math.max(28, Math.round(h * 0.028));
      const badgeW = Math.max(175, Math.round(w * 0.24));
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
      ctx.fillRect(14, 14, badgeW, badgeH);
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 14, badgeW, badgeH);
      ctx.fillStyle = "#fecdd3";
      ctx.font = `bold ${Math.max(12, Math.round(badgeH * 0.5))}px sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(`Page Marks: ${pageSubtotalText}`, 24, 14 + badgeH / 2);
      ctx.restore();

      // Total score ring ONLY on A-sheet (Page 1)
      if (isFrontSheet) {
        const r = Math.max(38, Math.min(w, h) * 0.052);
        const cx = w - r - Math.max(18, w * 0.025);
        const cy = r + Math.max(18, w * 0.025);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.08);
        ctx.strokeStyle = "#dc2626";
        ctx.lineWidth = Math.max(3, w * 0.004);
        ctx.fillStyle = "rgba(255, 241, 242, 0.94)";
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.1, r * 0.9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        const [num, den] = scoreText.split("/");
        ctx.fillStyle = "#b91c1c";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `bold ${Math.round(r * 0.56)}px Georgia, serif`;
        ctx.fillText(num || "0", 0, -r * 0.24);
        ctx.beginPath();
        ctx.moveTo(-r * 0.6, 0);
        ctx.lineTo(r * 0.6, 0);
        ctx.stroke();
        ctx.font = `bold ${Math.round(r * 0.42)}px Georgia, serif`;
        ctx.fillText(den || "0", 0, r * 0.34);
        ctx.restore();
      }

      // Clean line-by-line red-pen marks with zero overlap
      const count = Math.max(1, annotations.length);
      const topPad = Math.max(76, h * 0.09);
      const bottomPad = Math.max(36, h * 0.04);
      const stepY = (h - topPad - bottomPad) / count;

      annotations.forEach((a, idx) => {
        const isWrong = a.status === "WRONG" || Number(a.awarded || 0) <= 0;
        const maxM = Math.max(0.5, Number(a.maxMarks || 1));
        const awarded = isWrong ? 0 : Math.min(maxM, Number(a.awarded || 0));
        const isFull = !isWrong && awarded >= maxM;
        const symbol = isWrong ? "✗" : isFull ? "✓" : "○";
        const y = topPad + (idx + 0.5) * stepY;

        ctx.save();
        ctx.strokeStyle = "rgba(220, 38, 38, 0.38)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(w * 0.06, y + 6);
        ctx.lineTo(w * 0.74, y + 6);
        ctx.stroke();

        // Red-pen mark + marks on right margin of that line
        ctx.fillStyle = "#b91c1c";
        ctx.font = `bold ${Math.max(14, Math.round(w * 0.019))}px Georgia, serif`;
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(`${a.qLabel} ${symbol} ${awarded}/${maxM}`, w - 14, y);

        // Compact red-pen pill note (no colliding full-width text)
        const pillText = showExplanations && a.correctExplanation
          ? `${symbol} ${a.remark || ""} -> ${a.correctExplanation}`.slice(0, 64)
          : `${symbol} ${a.remark || ""}`.slice(0, 48);
        if (pillText.trim().length > 1) {
          ctx.fillStyle = "rgba(255, 241, 242, 0.9)";
          ctx.fillRect(w * 0.06, y - 13, Math.min(w * 0.62, 460), 18);
          ctx.fillStyle = "#991b1b";
          ctx.font = `italic ${Math.max(11, Math.round(w * 0.013))}px Georgia, serif`;
          ctx.textAlign = "left";
          ctx.fillText(pillText, w * 0.06 + 6, y - 4);
        }
        ctx.restore();
      });

      resolve(canvas.toDataURL("image/jpeg", 0.9));
    };
    img.onerror = () => resolve(baseDataUrl);
    img.src = baseDataUrl;
  });
}


async function autoRotateUpright(dataUrl: string, mimeType: string): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith("data:image/") || mimeType === "application/pdf") return dataUrl;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || 1000;
      const h = img.naturalHeight || 1400;
      const needsRotate = w > h * 1.08;
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(dataUrl);
      if (needsRotate) {
        canvas.width = h;
        canvas.height = w;
        ctx.translate(h / 2, w / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
      } else {
        canvas.width = w;
        canvas.height = h;
        ctx.drawImage(img, 0, 0, w, h);
      }
      resolve(canvas.toDataURL("image/jpeg", 0.92));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export default function AnswerSheetCheckerStudio() {
  const [sheets, setSheets] = React.useState<CheckedSheetRecord[]>([]);
  const [papers, setPapers] = React.useState<Record<string, SharedQuestionPaper>>({});

  const [selectedClass, setSelectedClass] = React.useState<string>("Class 12");
  const [selectedSection, setSelectedSection] = React.useState<string>("A");
  const [selectedSubject, setSelectedSubject] = React.useState<string>("Accountancy (Code 055)");
  const [selectedExamType, setSelectedExamType] = React.useState<string>("Pre-Board");
  const [paperSlot, setPaperSlot] = React.useState<1 | 2>(1);
  const [studentName, setStudentName] = React.useState<string>("");
  const [rollNo, setRollNo] = React.useState<string>("");

  const [activeTab, setActiveTab] = React.useState<"COPY" | "ARCHIVE" | "REPORT_CARD" | "INSIGHTS">("COPY");
  const [selectedSheetId, setSelectedSheetId] = React.useState<string>("");
  const [activePageIndex, setActivePageIndex] = React.useState<number>(0);
  const [selectedAnnotationId, setSelectedAnnotationId] = React.useState<string>("");
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [reportExamFilter, setReportExamFilter] = React.useState<string>("Pre-Board");

  const [showExplanations, setShowExplanations] = React.useState<boolean>(true);
  const [showSolutionModal, setShowSolutionModal] = React.useState<boolean>(false);
  const [isGeneratingSol, setIsGeneratingSol] = React.useState<boolean>(false);
  const [isEvaluating, setIsEvaluating] = React.useState<boolean>(false);
  const [bakedSheetUrl, setBakedSheetUrl] = React.useState<string>("");
  const [toast, setToast] = React.useState<string>("");
  const [aiError, setAiError] = React.useState<string>("");

  const paperKey = `${selectedClass}__${selectedSubject.trim().toLowerCase()}__${selectedExamType}__P${paperSlot}`;
  const currentPaper = papers[paperKey] || null;

  React.useEffect(() => {
    try {
      const sRaw = window.localStorage.getItem(SHEETS_KEY);
      if (sRaw) {
        const parsed = JSON.parse(sRaw) as CheckedSheetRecord[];
        if (Array.isArray(parsed)) {
          setSheets(parsed);
          // Stay blank by default until user uploads a new copy or selects one from Archive
        }
      }
      const pRaw = window.localStorage.getItem(PAPERS_KEY);
      if (pRaw) setPapers(JSON.parse(pRaw) as Record<string, SharedQuestionPaper>);
    } catch {}
  }, []);

  React.useEffect(() => {
    const onSelectStudent = (ev: Event) => {
      const d = (ev as CustomEvent<{
        studentName?: string;
        rollNo?: string;
        className?: string;
        section?: string;
        subject?: string;
      }>).detail || {};
      if (d.studentName) {
        setStudentName(d.studentName);
        setSearchQuery(d.studentName);
      }
      if (d.rollNo) setRollNo(String(d.rollNo));
      if (d.className) setSelectedClass(d.className);
      if (d.section) setSelectedSection(d.section);
      if (d.subject) setSelectedSubject(d.subject);
    };
    window.addEventListener("devgyan:select-sheet-student", onSelectStudent);
    return () => window.removeEventListener("devgyan:select-sheet-student", onSelectStudent);
  }, []);

  const persistSheets = (next: CheckedSheetRecord[]) => {
    setSheets(next);
    try {
      window.localStorage.setItem(SHEETS_KEY, JSON.stringify(next));
    } catch {
      setToast("Session mein sab saved hai; purane bade PDFs delete karke storage free kar sakte hain.");
    }
  };

  const persistPapers = (next: Record<string, SharedQuestionPaper>) => {
    setPapers(next);
    try {
      window.localStorage.setItem(PAPERS_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleUploadQuestionPaper = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result || "");
      const base64 = raw.includes(",") ? raw.split(",")[1] : "";
      const next = {
        ...papers,
        [paperKey]: {
          key: paperKey,
          className: selectedClass,
          subject: selectedSubject,
          examType: selectedExamType,
          paperSlot,
          fileName: file.name,
          mimeType: file.type || (file.name.endsWith(".pdf") ? "application/pdf" : "image/jpeg"),
          base64,
          solutionText: currentPaper?.solutionText || "",
          totalMarks: currentPaper?.totalMarks,
          updatedAt: new Date().toLocaleString("en-IN"),
        },
      };
      persistPapers(next);
      setToast(`Paper ${paperSlot} saved for ${selectedClass} · ${selectedSubject} · ${selectedExamType}.`);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleGenerateSolution = async () => {
    if (!currentPaper) {
      setAiError("Pehle Question Paper upload karein (Button 1).");
      return;
    }
    setIsGeneratingSol(true);
    setAiError("");
    try {
      const res = await fetch("/api/exam-checker/solution", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionPaperBase64: currentPaper.base64,
          mimeType: currentPaper.mimeType,
          className: selectedClass,
          subject: selectedSubject,
          examType: selectedExamType,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data?.error || "Solution generation failed.");
      } else {
        const next = {
          ...papers,
          [paperKey]: {
            ...currentPaper,
            solutionText: String(data.solutionText || ""),
            updatedAt: new Date().toLocaleString("en-IN"),
          },
        };
        persistPapers(next);
        setShowSolutionModal(true);
      }
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : "Network error");
    } finally {
      setIsGeneratingSol(false);
    }
  };

  const handleUploadAndEvaluateSheet = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setIsEvaluating(true);
    setAiError("");

    const pages: SheetPage[] = await Promise.all(
      files.map(
        (file, idx) =>
          new Promise<SheetPage>((resolve) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve({
                pageNumber: idx + 1,
                fileName: file.name,
                mimeType: file.type || (file.name.endsWith(".pdf") ? "application/pdf" : "image/jpeg"),
                dataUrl: String(reader.result || ""),
              });
            reader.readAsDataURL(file);
          })
      )
    );

    const fallbackName = studentName.trim() || files[0].name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
    let finalName = fallbackName;
    let finalRoll = rollNo.trim() || "—";
    const allAnnotations: QuestionAnnotation[] = [];

    for (let i = 0; i < pages.length; i++) {
      const [, imageBase64] = pages[i].dataUrl.split(",");
      if (!imageBase64) continue;
      try {
        const res = await fetch("/api/exam-checker/evaluate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64,
            mimeType: pages[i].mimeType,
            questionPaperBase64: currentPaper?.base64 || undefined,
            questionPaperMimeType: currentPaper?.mimeType || undefined,
            testTitle: selectedExamType,
            rubricNotes: currentPaper?.solutionText
              ? "Evaluate strictly against this solution:\n" + currentPaper.solutionText.slice(0, 1500)
              : "Strict CBSE checking. Mark wrong MCQs WRONG (0 marks).",
            fileName: pages[i].fileName,
            pageNumber: i + 1,
            className: selectedClass,
            subject: selectedSubject,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setAiError(data?.error || `AI error on page ${i + 1}`);
          continue;
        }
        if (typeof data?.paperTotalMarks === "number" && data.paperTotalMarks > 0 && currentPaper) {
          persistPapers({
            ...papers,
            [paperKey]: { ...currentPaper, totalMarks: data.paperTotalMarks },
          });
        }
        if (!studentName.trim() && data?.studentName) finalName = String(data.studentName);
        if (!rollNo.trim() && data?.rollNo) finalRoll = String(data.rollNo);
        if (Array.isArray(data?.annotations)) {
          data.annotations.forEach((a: Record<string, unknown>, idx: number) => {
            allAnnotations.push({
              id: `p${i}-q${idx}-${Date.now()}`,
              pageIndex: i,
              qLabel: String(a.qLabel || `Q${idx + 1}`),
              topic: String(a.topic || selectedSubject),
              awarded: Number(a.awarded ?? 0),
              maxMarks: Number(a.maxMarks ?? 1),
              status: (a.status === "CORRECT" || a.status === "WRONG" ? a.status : "PARTIAL") as QuestionAnnotation["status"],
              mistakeText: String(a.mistakeText || ""),
              remark: String(a.remark || ""),
              correctExplanation: String(a.correctExplanation || ""),
              xPct: Math.min(86, Math.max(15, Number(a.xPct ?? 72))),
              yPct: Math.min(86, Math.max(14, Number(a.yPct ?? 20 + idx * 14))),
            });
          });
        }
      } catch (err: unknown) {
        setAiError(err instanceof Error ? err.message : "Evaluation failed");
      }
    }

    const newRecord: CheckedSheetRecord = {
      id: "sheet-" + Date.now(),
      studentName: finalName,
      rollNo: finalRoll,
      className: selectedClass,
      section: selectedSection,
      subject: selectedSubject,
      examType: selectedExamType,
      paperSlot,
      testTitle: selectedExamType,
      checkedAt: new Date().toLocaleString("en-IN"),
      pages,
      annotations: allAnnotations,
    };

    const next = [newRecord, ...sheets];
    persistSheets(next);
    setSelectedSheetId(newRecord.id);
    setActivePageIndex(0);
    setSelectedAnnotationId(allAnnotations[0]?.id || "");
    setActiveTab("COPY");
    setIsEvaluating(false);
    setToast(`${finalName} (${finalRoll}) ki ${pages.length} page copy ${selectedExamType} Paper ${paperSlot} mein save ho gayi.`);
    e.target.value = "";
  };

  const calcTotals = (sheet: CheckedSheetRecord) => {
    const rawObt = sheet.annotations.reduce((acc, a) => acc + Number(a.awarded || 0), 0);
    const sumMax = sheet.annotations.reduce((acc, a) => acc + Number(a.maxMarks || 0), 0);
    const paperMax = Number(currentPaper?.totalMarks || 0);
    const max = paperMax > 0 ? paperMax : sumMax;
    const obtained = max > 0 ? Math.min(rawObt, max) : rawObt;
    return {
      obtained: Math.round(obtained * 10) / 10,
      max,
      pct: max > 0 ? Math.round((obtained / max) * 100) : 0,
    };
  };

  const activeSheet = selectedSheetId ? sheets.find((s) => s.id === selectedSheetId) || null : null;
  const activePage = activeSheet?.pages[activePageIndex] || activeSheet?.pages[0] || null;
  const pageAnnotations = activeSheet ? activeSheet.annotations.filter((a) => a.pageIndex === activePageIndex) : [];
  const activeTotals = activeSheet ? calcTotals(activeSheet) : { obtained: 0, max: 0, pct: 0 };

  React.useEffect(() => {
    let cancelled = false;
    if (!activePage || activePage.mimeType === "application/pdf" || !activePage.dataUrl) {
      setBakedSheetUrl("");
      return;
    }
    const pageAnns = activeSheet ? activeSheet.annotations.filter((a) => a.pageIndex === activePageIndex) : [];
    const pObt = pageAnns.reduce((sum, item) => sum + Number(item.awarded || 0), 0);
    const pMax = pageAnns.reduce((sum, item) => sum + Number(item.maxMarks || 0), 0);
    const pageSubtotalText = `${Math.round(pObt * 10) / 10}/${Math.round(pMax * 10) / 10 || 0}`;
    void autoRotateUpright(activePage.dataUrl, activePage.mimeType).then((uprightUrl) =>
      renderRedPenSheetCanvas(
        uprightUrl,
        `${activeTotals.obtained}/${activeTotals.max || 50}`,
        pageSubtotalText,
        activePageIndex === 0,
        pageAnns,
        showExplanations
      )
    ).then((url) => {
      if (!cancelled) setBakedSheetUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [activePage?.dataUrl, activePage?.mimeType, activePageIndex, activeSheet?.id, activeSheet?.annotations, activeTotals.obtained, activeTotals.max, showExplanations]);

  const archiveMatches = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sheets.filter((s) => {
      if (!q) return true;
      return (
        s.studentName.toLowerCase().includes(q) ||
        s.rollNo.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q) ||
        s.subject.toLowerCase().includes(q) ||
        s.examType.toLowerCase().includes(q)
      );
    });
  }, [sheets, searchQuery]);

  const reportCardSheets = React.useMemo(
    () => sheets.filter((s) => s.examType === reportExamFilter),
    [sheets, reportExamFilter]
  );

  const overrideAnnotationMark = (sheetId: string, annId: string, nextStatus: "CORRECT" | "WRONG") => {
    const nextSheets = sheets.map((sh) => {
      if (sh.id !== sheetId) return sh;
      const nextAnns = sh.annotations.map((an) => {
        if (an.id !== annId) return an;
        const maxM = Number(an.maxMarks || 1);
        return {
          ...an,
          status: nextStatus,
          awarded: nextStatus === "CORRECT" ? maxM : 0,
          remark: nextStatus === "CORRECT" ? "Verified correct by teacher." : "Marked wrong by teacher.",
        };
      });
      return { ...sh, annotations: nextAnns };
    });
    persistSheets(nextSheets);
  };

  const deleteSheet = (id: string) => {
    const next = sheets.filter((s) => s.id !== id);
    persistSheets(next);
    if (selectedSheetId === id) {
      setSelectedSheetId(next[0]?.id || "");
      setActivePageIndex(0);
    }
  };

  return (
    <section id="acad-answer-checker" className="mt-4 rounded-2xl border border-slate-700/80 bg-[#060f1e] p-5 space-y-5 text-slate-100">
      <div className="grid grid-cols-1 md:grid-cols-7 gap-2.5 text-xs rounded-xl border border-slate-800 bg-[#040a14] p-3.5">
        <select
          value={selectedClass}
          onChange={(e) => {
            const cls = e.target.value;
            setSelectedClass(cls);
            const list = SUBJECTS_BY_CLASS[cls] || [];
            if (list.length > 0 && !list.includes(selectedSubject)) setSelectedSubject(list[0]);
          }}
          className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-white"
        >
          {ALL_CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={selectedSection} onChange={(e) => setSelectedSection(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-white">
          {SECTIONS.map((s) => <option key={s} value={s}>Sec {s}</option>)}
        </select>
        <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-white">
          {(SUBJECTS_BY_CLASS[selectedClass] || [selectedSubject]).map((subj) => <option key={subj} value={subj}>{subj}</option>)}
        </select>
        <select value={selectedExamType} onChange={(e) => { setSelectedExamType(e.target.value); setReportExamFilter(e.target.value); }} className="rounded-lg border border-indigo-500/60 bg-indigo-950/60 px-2.5 py-2 text-indigo-100 font-semibold">
          {EXAM_TYPES.map((ex) => <option key={ex} value={ex}>{ex}</option>)}
        </select>
        <select value={String(paperSlot)} onChange={(e) => setPaperSlot(Number(e.target.value) === 2 ? 2 : 1)} className="rounded-lg border border-amber-500/60 bg-amber-950/60 px-2.5 py-2 text-amber-100 font-semibold">
          <option value="1">Paper 1 (Main)</option>
          <option value="2">Paper 2 (Re-Exam)</option>
        </select>
        <input value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="Student Name" className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-white" />
        <input value={rollNo} onChange={(e) => setRollNo(e.target.value)} placeholder="Roll No." className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-white" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-950/20 p-3.5 text-xs">
        <div>
          <div className="font-bold text-amber-200">
            Shared Paper (Max 2/Session): {selectedClass} · {selectedSubject} · {selectedExamType} · Paper {paperSlot}
            {currentPaper?.totalMarks ? ` · Max Marks: ${currentPaper.totalMarks}` : ""}
          </div>
          <div className="text-[11px] text-slate-300">
            {currentPaper ? `Uploaded: ${currentPaper.fileName}` : "No question paper uploaded for this slot yet."}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="cursor-pointer rounded-lg bg-sky-600 hover:bg-sky-500 px-3.5 py-2 font-semibold text-white">
            1. Upload Question Paper
            <input type="file" accept="image/*,.pdf" onChange={handleUploadQuestionPaper} className="hidden" />
          </label>
          <button type="button" onClick={handleGenerateSolution} disabled={isGeneratingSol || !currentPaper} className="rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 px-3.5 py-2 font-semibold text-white">
            {isGeneratingSol ? "Generating..." : "2. Generate Paper Solution"}
          </button>
          <button type="button" onClick={() => setShowSolutionModal(true)} disabled={!currentPaper?.solutionText} className="rounded-lg border border-emerald-500/50 bg-emerald-950/70 disabled:opacity-40 px-3.5 py-2 font-semibold text-emerald-200">
            3. View Paper Solution
          </button>
          <label className="cursor-pointer rounded-lg bg-rose-600 hover:bg-rose-500 px-3.5 py-2 font-semibold text-white">
            {isEvaluating ? "Evaluating..." : "+ Upload & Check Student Copy"}
            <input type="file" accept="image/*,.pdf" multiple onChange={handleUploadAndEvaluateSheet} className="hidden" />
          </label>
          {bakedSheetUrl ? (
            <a
              href={bakedSheetUrl}
              download={(activeSheet?.studentName || "checked_sheet").replace(/\s+/g, "_") + "_page_" + (activePageIndex + 1) + ".jpg"}
              className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3.5 py-2 font-semibold text-white"
            >
              Save Red-Pen Copy
            </a>
          ) : null}
        </div>
      </div>

      {aiError ? (
        <div className="rounded-xl border border-amber-500/40 bg-amber-950/50 px-4 py-2 text-xs text-amber-200 flex justify-between">
          <span>{aiError}</span>
          <button type="button" onClick={() => setAiError("")} className="underline">Dismiss</button>
        </div>
      ) : null}
      {toast ? (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/50 px-4 py-2 text-xs text-emerald-200 flex justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast("")} className="underline">Dismiss</button>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 text-xs">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "COPY", label: "1. Checked Copy (Multi-Page)" },
            { id: "ARCHIVE", label: "2. Student Archive (All Subjects)" },
            { id: "REPORT_CARD", label: "3. Report Card (Exam-Wise)" },
            { id: "INSIGHTS", label: "4. Class Insights" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as "COPY" | "ARCHIVE" | "REPORT_CARD" | "INSIGHTS")}
              className={activeTab === t.id ? "rounded-lg bg-sky-600 px-3.5 py-2 font-semibold text-white" : "rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-slate-300"}
            >
              {t.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
          <input type="checkbox" checked={showExplanations} onChange={(e) => setShowExplanations(e.target.checked)} />
          Show Explanations on Copy
        </label>
      </div>

      {activeTab === "COPY" ? (
        activeSheet && activePage ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 space-y-2.5">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {activeSheet.pages.map((p, idx) => (
                  <button key={p.pageNumber} type="button" onClick={() => setActivePageIndex(idx)} className={idx === activePageIndex ? "rounded-lg bg-rose-600 px-3 py-1 font-bold text-white" : "rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-slate-300"}>
                    Page {p.pageNumber}
                  </button>
                ))}
                <span className="ml-auto text-[11px] text-slate-300">
                  {activeSheet.studentName} ({activeSheet.rollNo}) · <strong className="text-rose-400">{activeTotals.obtained}/{activeTotals.max}</strong>
                </span>
              </div>
              <div className="relative rounded-2xl border-2 border-rose-500/40 bg-slate-950 overflow-hidden min-h-[520px]">
                {activePage.mimeType === "application/pdf" ? (
                  <iframe src={activePage.dataUrl} title={activePage.fileName} className="w-full h-[640px] bg-white" />
                ) : (
                  <img src={bakedSheetUrl || activePage.dataUrl} alt={activePage.fileName} className="w-full h-auto block" />
                )}
              </div>
            </div>
            <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#040a14] p-4 space-y-2.5 max-h-[640px] overflow-y-auto text-xs">
              <div className="font-bold text-white">Page {activePage.pageNumber} — Marks, Remarks & Explanations</div>
              {pageAnnotations.length === 0 ? (
                <div className="text-slate-400">No annotations for this page yet.</div>
              ) : (
                pageAnnotations.map((a) => (
                  <div key={a.id} onClick={() => setSelectedAnnotationId(a.id)} className={a.id === selectedAnnotationId ? "rounded-xl border border-rose-500 bg-slate-900 p-3 space-y-1" : "rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1"}>
                    <div className="flex justify-between font-bold text-white">
                      <span>{a.status === "CORRECT" ? "✓" : a.status === "WRONG" ? "✗" : "○"} {a.qLabel} · {a.topic}</span>
                      <span className="text-rose-400">{a.awarded}/{a.maxMarks}</span>
                    </div>
                    {a.mistakeText ? <div className="text-amber-300 text-[11px]">Mistake: {a.mistakeText}</div> : null}
                    <div className="text-rose-300">{a.remark}</div>
                    {showExplanations && a.correctExplanation ? <div className="text-emerald-300">{a.correctExplanation}</div> : null}
                    <div className="flex gap-1.5 pt-1">
                      <button type="button" onClick={(e) => { e.stopPropagation(); overrideAnnotationMark(activeSheet.id, a.id, "CORRECT"); }} className="rounded bg-rose-950 border border-rose-500/40 px-2 py-0.5 text-[10px] text-rose-200">✓ Full</button>
                      <button type="button" onClick={(e) => { e.stopPropagation(); overrideAnnotationMark(activeSheet.id, a.id, "WRONG"); }} className="rounded bg-slate-900 border border-slate-700 px-2 py-0.5 text-[10px] text-amber-300">✗ 0</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-400">
            Upar Class, Subject, Exam Type, Paper Slot aur Student Name/Roll No. daalkar <strong>+ Upload & Check Student Copy</strong> click karein.
          </div>
        )
      ) : null}

      {activeTab === "ARCHIVE" ? (
        <div className="space-y-3 text-xs">
          <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search by Student Name, Roll No., Class, Subject, or Exam..." className="w-full max-w-md rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {archiveMatches.map((s) => {
              const tot = calcTotals(s);
              return (
                <div key={s.id} className="rounded-xl border border-slate-800 bg-[#040a14] p-3.5 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-bold text-white">{s.studentName} ({s.rollNo})</div>
                      <div className="text-slate-400">{s.className}-{s.section} · {s.subject}</div>
                      <div className="text-indigo-300 text-[11px]">{s.examType} · Paper {s.paperSlot} · {s.pages.length} page(s)</div>
                    </div>
                    <span className="rounded-full bg-rose-950 border border-rose-500/40 px-2.5 py-0.5 font-bold text-rose-300">{tot.obtained}/{tot.max}</span>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => { setSelectedSheetId(s.id); setActivePageIndex(0); setActiveTab("COPY"); }} className="flex-1 rounded-lg bg-sky-600 py-1.5 font-semibold text-white">View Full Copy</button>
                    <button type="button" onClick={() => deleteSheet(s.id)} className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-rose-400">Delete</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {activeTab === "REPORT_CARD" ? (
        <div className="space-y-4 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {EXAM_TYPES.map((ex) => (
              <button key={ex} type="button" onClick={() => setReportExamFilter(ex)} className={reportExamFilter === ex ? "rounded-lg bg-indigo-600 px-3 py-1.5 font-bold text-white" : "rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-300"}>
                {ex}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-900 text-slate-300">
                <tr>
                  <th className="p-2.5">Student</th>
                  <th className="p-2.5">Class / Roll</th>
                  <th className="p-2.5">Subject</th>
                  <th className="p-2.5">Paper</th>
                  <th className="p-2.5">Marks</th>
                  <th className="p-2.5">Action</th>
                </tr>
              </thead>
              <tbody>
                {reportCardSheets.length === 0 ? (
                  <tr><td colSpan={6} className="p-4 text-center text-slate-400">No answer sheets saved for {reportExamFilter} yet.</td></tr>
                ) : (
                  reportCardSheets.map((s) => {
                    const tot = calcTotals(s);
                    return (
                      <tr key={s.id} className="border-t border-slate-800">
                        <td className="p-2.5 font-semibold text-white">{s.studentName}</td>
                        <td className="p-2.5 text-slate-300">{s.className}-{s.section} / {s.rollNo}</td>
                        <td className="p-2.5 text-slate-300">{s.subject}</td>
                        <td className="p-2.5 text-amber-300">P{s.paperSlot}</td>
                        <td className="p-2.5 font-bold text-emerald-300">{tot.obtained}/{tot.max} ({tot.pct}%)</td>
                        <td className="p-2.5">
                          <button type="button" onClick={() => { setSelectedSheetId(s.id); setActivePageIndex(0); setActiveTab("COPY"); }} className="rounded bg-sky-600 px-2.5 py-1 text-white">Open Copy</button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {activeTab === "INSIGHTS" ? (
        <div className="rounded-xl border border-slate-800 bg-[#040a14] p-4 text-xs text-slate-300">
          Total saved sheets: <strong className="text-white">{sheets.length}</strong> · Exam filter: <strong className="text-indigo-300">{reportExamFilter}</strong>
        </div>
      ) : null}

      {showSolutionModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-2xl border border-slate-700 bg-[#060f1e] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">Paper Solution — {selectedClass} · {selectedSubject} ({selectedExamType} · P{paperSlot})</h3>
                <p className="text-xs text-slate-400">{currentPaper?.fileName}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => window.print()} className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white">Print</button>
                <button type="button" onClick={() => setShowSolutionModal(false)} className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200">Close</button>
              </div>
            </div>
            <pre className="whitespace-pre-wrap font-sans text-xs text-slate-100 leading-relaxed">
              {currentPaper?.solutionText || "No solution generated yet."}
            </pre>
          </div>
        </div>
      ) : null}
    </section>
  );
}
