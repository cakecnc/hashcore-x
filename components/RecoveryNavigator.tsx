"use client";

import Link from "next/link";
import { useState } from "react";
import { inspectLocalFile } from "@/lib/recovery/file-inspection";

type RecoveryTarget = "archive" | "document" | "hash" | "account" | "website";

const targets: { id: RecoveryTarget; title: string; description: string; label: string }[] = [
  { id: "archive", title: "압축파일", description: "ZIP · 7z · RAR", label: "로컬 연동 준비 중" },
  { id: "document", title: "문서", description: "PDF · Word · Excel · PowerPoint", label: "로컬 연동 준비 중" },
  { id: "hash", title: "암호 해시", description: "MD5 · SHA-1 · NTLM · SHA-256 · SHA-512", label: "현재 지원" },
  { id: "account", title: "내 온라인 계정", description: "저장된 로그인 정보 확인 · 계정 복구", label: "안내 제공" },
  { id: "website", title: "웹사이트 접속 진단", description: "운영 사이트의 IP · DNS · TLS 점검", label: "기획 안내" },
];

function classifyFile(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["zip", "7z", "rar"].includes(ext)) return { kind: "압축파일", detail: "ZIP·7z·RAR 복구 엔진은 아직 연결되지 않았습니다." };
  if (["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(ext)) return { kind: "문서", detail: "PDF·Office 복구 엔진은 아직 연결되지 않았습니다." };
  return { kind: "지원 여부 미확인", detail: "이 형식은 아직 복구 대상으로 검증하지 않았습니다." };
}

export function RecoveryNavigator() {
  const [target, setTarget] = useState<RecoveryTarget>("archive");
  const [selection, setSelection] = useState<{ kind: string; detail: string; size: string; signature: string; warning?: string } | null>(null);
  const current = targets.find((item) => item.id === target)!;

  return (
    <div className="recovery-navigator">
      <div className="recovery-choices" role="group" aria-label="복구 대상 선택">
        {targets.map((item) => (
          <button
            key={item.id}
            type="button"
            className={target === item.id ? "recovery-choice is-selected" : "recovery-choice"}
            aria-pressed={target === item.id}
            onClick={() => { setTarget(item.id); setSelection(null); }}
          >
            <span className="recovery-choice-status">{item.label}</span>
            <strong>{item.title}</strong>
            <small>{item.description}</small>
          </button>
        ))}
      </div>

      <section className="recovery-result" aria-live="polite" aria-label="복구 대상별 안내">
        <span className="eyebrow">SELECTED · {current.title}</span>
        {target === "archive" || target === "document" ? (
          <>
            <h2>파일 형식부터 확인하세요</h2>
            <p>
              파일을 선택하면 <strong>확장자·크기·파일 앞부분 32바이트만 브라우저에서 분석</strong>합니다.
              파일을 업로드하거나 전체 내용을 읽지 않습니다. 실제 암호 해제 엔진은 아직 제공되지 않습니다.
            </p>
            <label className="recovery-file-label" htmlFor="recovery-file">파일 형식 확인</label>
            <input
              id="recovery-file"
              type="file"
              accept={target === "archive" ? ".zip,.7z,.rar" : ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"}
              onChange={async (event) => {
                const input = event.currentTarget;
                const file = input.files?.[0];
                if (!file) { setSelection(null); return; }
                setSelection(null);
                const result = classifyFile(file.name);
                let signature = "확인하지 못했습니다.";
                let warning: string | undefined;
                try {
                  const probe = await inspectLocalFile(file);
                  signature = `${probe.format}: ${probe.evidence}`;
                  warning = probe.warning;
                } catch {
                  warning = "파일 서명 검사에 실패했습니다. 파일 자체는 업로드하지 않았습니다.";
                }
                if (input.files?.[0] !== file) return;
                setSelection({
                  ...result,
                  signature,
                  warning,
                  size: file.size < 1024 * 1024
                    ? `${Math.max(1, Math.ceil(file.size / 1024)).toLocaleString("ko-KR")} KB`
                    : `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
                });
              }}
            />
            {selection && (
              <div className="recovery-file-result" role="status">
                <strong>{selection.kind} · {selection.size}</strong>
                <p>{selection.signature}</p>
                <p>{selection.detail}</p>
                {selection.warning && <p>{selection.warning}</p>}
                <p>파일 형식 식별은 복구 가능성이나 암호화 상태를 확정하지 않습니다.</p>
              </div>
            )}
            <p className="recovery-caution">향후 지원 예정: 소유권 확인 → 로컬 형식 분석 → 기억 단서 입력 → 제한 실행 → 결과 일회성 표시·삭제</p>
            <Link className="button button-ghost" href="/guide#recovery-types">지원 형식 및 개발 단계 보기 →</Link>
          </>
        ) : null}

        {target === "hash" ? (
          <>
            <h2>로컬 해시 검증을 시작하세요</h2>
            <p>
              현재 로컬 GPU Runner에서 Raw MD5·SHA-1·NTLM·SHA-256·SHA-512를 지원합니다.
              설치된 Hashcat과 별도 로컬 Runner가 필요하며, <strong>승인받은 오프라인 데이터</strong>만 사용할 수 있습니다.
            </p>
            <ol className="recovery-steps">
              <li>검증할 해시 형식과 작업 권한을 확인합니다.</li>
              <li>Mac의 로컬 Runner에 연결하고 Benchmark를 확인합니다.</li>
              <li>제한된 사전 후보를 검사한 뒤 민감 결과를 삭제합니다.</li>
            </ol>
            <div className="recovery-links">
              <Link className="button button-primary" href="/runner">GPU Runner 열기 →</Link>
              <Link className="button button-ghost" href="/guide#runner">설정 방법 보기</Link>
            </div>
          </>
        ) : null}

        {target === "account" ? (
          <>
            <h2>내 계정의 로그인 정보 확인</h2>
            <p>
              <strong>내 온라인 계정 정보를 확인할 때 웹사이트 소유권은 필요하지 않습니다.</strong>
              본인이 사용하는 계정과 기기에서 저장된 로그인 정보를 확인하거나, 서비스의 정상적인 계정 복구 절차를 이용합니다.
            </p>
            <ol className="recovery-steps">
              <li>내 브라우저 또는 운영체제의 비밀번호 관리자에서 해당 계정이 저장되어 있는지 확인합니다. 저장된 암호 조회에는 기기 잠금 해제가 필요할 수 있습니다.</li>
              <li>패스키로 로그인했다면 일반 비밀번호가 저장되어 있지 않을 수 있습니다. 패스키는 원문 비밀번호처럼 표시할 수 없습니다.</li>
              <li>저장된 정보가 없다면 해당 서비스의 비밀번호 재설정, 이메일·전화번호 확인, MFA 복구 수단을 사용합니다.</li>
            </ol>
            <p className="recovery-caution">
              HASHCORE X는 다른 서비스의 비밀번호를 서버에서 읽거나 복원하지 않습니다. 저장된 비밀번호를 수집하거나 이 페이지에 입력받지 않습니다.
            </p>
            <Link className="button button-ghost" href="/guide#account-access">내 계정 정보 확인 방법 보기 →</Link>
          </>
        ) : null}

        {target === "website" ? (
          <>
            <h2>운영 중인 웹사이트의 접속 경로 진단</h2>
            <p>
              이 메뉴는 계정 비밀번호 확인과 별개입니다. <strong>직접 관리하거나 점검 권한을 받은 사이트</strong>의
              IP별 접속 상태, DNS, TLS 인증서, HTTP 응답 및 지연 시간을 비교하는 기능을 기획하고 있습니다.
            </p>
            <div className="recovery-web-guides">
              <div>
                <strong>접속 장애 진단</strong>
                <p>사전에 승인된 연결망에서 정상 접속 여부와 인증서·서버 응답을 점검합니다.</p>
              </div>
              <div>
                <strong>계정 비밀번호 확인은 별도</strong>
                <p>내 계정의 저장된 로그인 정보는 사이트 소유권과 무관하게 비밀번호 관리자나 공식 복구 수단으로 확인합니다.</p>
              </div>
            </div>
            <p className="recovery-caution">
              IP를 바꿔 로그인 제한, CAPTCHA 또는 접근 차단을 우회하는 기능은 제공하지 않습니다.
            </p>
            <Link className="button button-ghost" href="/guide#website-diagnostics">사이트 접속 진단 설계 보기 →</Link>
          </>
        ) : null}
      </section>
    </div>
  );
}
