/**
 * A privacy-preserving *format probe*, not a password recovery engine.
 * Only the first 32 bytes of the selected local file are inspected.
 */
export type LocalFormat = "ZIP" | "7z" | "RAR4" | "RAR5" | "PDF" | "OLE" | "GZIP" | "UNKNOWN";

export interface LocalFileProbe {
  format: LocalFormat;
  evidence: string;
  warning?: string;
  zipFirstEntryEncrypted?: boolean;
}

const starts = (bytes: Uint8Array, signature: number[]) =>
  bytes.length >= signature.length && signature.every((value, index) => bytes[index] === value);

export function inspectFileHeader(bytes: Uint8Array, filename: string): LocalFileProbe {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  const isOfficeZip = ["docx", "xlsx", "pptx"].includes(ext);
  if (starts(bytes, [0x50, 0x4b, 0x03, 0x04])) {
    const firstEncrypted = bytes.length >= 8 ? Boolean((bytes[6] | (bytes[7] << 8)) & 1) : undefined;
    return {
      format: "ZIP",
      evidence: isOfficeZip ? "ZIP 기반 Office 컨테이너 형식" : "ZIP 로컬 파일 헤더 확인",
      zipFirstEntryEncrypted: firstEncrypted,
      warning: firstEncrypted === true
        ? "첫 번째 ZIP 항목의 암호화 플래그가 설정되어 있습니다. 전체 파일의 복구 가능 여부는 판별하지 않습니다."
        : "첫 ZIP 항목만 검사했습니다. 다른 항목의 암호화 상태 및 복구 가능 여부는 확인되지 않았습니다.",
    };
  }
  if (starts(bytes, [0x50, 0x4b, 0x05, 0x06]) || starts(bytes, [0x50, 0x4b, 0x07, 0x08])) {
    return { format: "ZIP", evidence: "ZIP 컨테이너 시그니처 확인", warning: "암호화 상태는 확인되지 않았습니다." };
  }
  if (starts(bytes, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c])) {
    return { format: "7z", evidence: "7-Zip 파일 시그니처 확인", warning: "암호화 상태는 확인되지 않았습니다." };
  }
  if (starts(bytes, [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07, 0x01, 0x00])) {
    return { format: "RAR5", evidence: "RAR5 파일 시그니처 확인", warning: "암호화 상태는 확인되지 않았습니다." };
  }
  if (starts(bytes, [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07, 0x00])) {
    return { format: "RAR4", evidence: "RAR4 파일 시그니처 확인", warning: "암호화 상태는 확인되지 않았습니다." };
  }
  if (starts(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
    return { format: "PDF", evidence: "PDF 파일 헤더 확인", warning: "문서의 암호화 여부는 헤더 검사만으로 확인할 수 없습니다." };
  }
  if (starts(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) {
    return { format: "OLE", evidence: "OLE/Compound File 헤더 확인", warning: "구형 Office 문서 또는 암호화 Office 컨테이너일 수 있으며 판별에는 별도 로컬 분석이 필요합니다." };
  }
  if (starts(bytes, [0x1f, 0x8b, 0x08])) {
    return { format: "GZIP", evidence: "GZIP 압축 헤더 확인", warning: "GZIP 자체는 일반적으로 비밀번호 기반 암호화를 제공하지 않습니다." };
  }
  return { format: "UNKNOWN", evidence: "지원 목록에서 확인 가능한 파일 시그니처를 찾지 못했습니다.", warning: "확장자만으로 파일 형식이나 암호화 여부를 확정하지 않습니다." };
}

export async function inspectLocalFile(file: File): Promise<LocalFileProbe> {
  const bytes = new Uint8Array(await file.slice(0, 32).arrayBuffer());
  return inspectFileHeader(bytes, file.name);
}
