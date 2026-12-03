import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { RecoveryNavigator } from "@/components/RecoveryNavigator";

export const metadata: Metadata = {
  title: "복구 시작",
  description: "파일·암호 해시·사이트 접근 문제를 구분하고 실제 지원 범위를 확인하는 로컬 복구 안내",
};

export default function StartPage() {
  return (
    <AppShell active="start">
      <section className="recovery-page" aria-labelledby="recovery-title">
        <div className="page-heading">
          <span className="eyebrow">HASHCORE X · RECOVERY GUIDE</span>
          <h1 id="recovery-title">무엇을 확인하거나 복구하시나요?</h1>
          <p>
            어려운 Hashcat 명령어부터 찾을 필요 없습니다.
            대상 유형을 선택하면 <strong>현재 가능한 작업과 아직 개발 중인 기능</strong>을 구분해 안내합니다.
          </p>
        </div>
        <div className="recovery-permission-note">
          <strong>파일·해시는 본인 소유 또는 점검 권한이 있는 데이터만 사용하세요.</strong>
          <span>내 온라인 계정 정보 확인에는 웹사이트 소유권이 필요하지 않습니다. 다만 본인 계정·기기에서만 확인해야 하며, 사이트 접속 진단은 운영·점검 권한이 있는 대상에 한정합니다.</span>
        </div>
        <RecoveryNavigator />
      </section>
    </AppShell>
  );
}
