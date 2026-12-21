export const CBSE_SCHOOL_DEPARTMENTS = [
  "Computer Science & AI",
  "Mathematics & Computing",
  "Science Department",
  "English & Languages",
  "Hindi & Sanskrit",
  "Social Science & Humanities",
  "Commerce & Accountancy",
  "Physical Education & Yoga",
  "Fine Arts, Music & Craft",
  "Pre-Primary (Nursery - UKG)",
  "Primary Wing (Classes 1 - 5)",
  "Middle Wing (Classes 6 - 8)",
  "Administration",
  "Accounts & Finance",
  "Examination & Controller",
  "Library & Resource Center",
  "IT & Lab Technicians",
  "Transport & Fleet",
  "Hostel & Warden",
  "Security & Safety",
  "Support & Sanitation",
] as const;

export const SCHOOL_CLASS_SECTIONS = [
  "Nursery - A", "Nursery - B",
  "LKG - A", "LKG - B",
  "UKG - A", "UKG - B",
  "Class 1 - A", "Class 1 - B",
  "Class 2 - A", "Class 2 - B",
  "Class 3 - A", "Class 3 - B",
  "Class 4 - A", "Class 4 - B",
  "Class 5 - A", "Class 5 - B",
  "Class 6 - A", "Class 6 - B",
  "Class 7 - A", "Class 7 - B",
  "Class 8 - A", "Class 8 - B",
  "Class 9 - A", "Class 9 - B",
  "Class 10 - A", "Class 10 - B",
  "Class 11 Science - A", "Class 11 Commerce - A", "Class 11 Humanities - A",
  "Class 12 Science - A", "Class 12 Commerce - A", "Class 12 Humanities - A",
] as const;

export interface UploadedDocMeta {
  name: string;
  type: string;
  size: number;
  dataUrl: string;
}

export function readFileAsDataUrl(file: File): Promise<UploadedDocMeta> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve({
        name: file.name,
        type: file.type || "application/octet-stream",
        size: file.size,
        dataUrl: String(reader.result || ""),
      });
    reader.onerror = () => reject(reader.error || new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}
