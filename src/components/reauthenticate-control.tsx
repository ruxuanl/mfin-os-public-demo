import { DemoButton } from "@/components/demo-feedback";

export function ReauthenticateControl({ returnTo }: { returnTo?: string }) {
  void returnTo;
  return <div className="reauth-control">
    <DemoButton action="Passkey 重新验证">使用 Passkey / Face ID 重新验证</DemoButton>
    <DemoButton action="使用 Google 重新登录验证">使用 Google 重新登录验证</DemoButton>
  </div>;
}
