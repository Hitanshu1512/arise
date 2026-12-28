// A template re-mounts on every navigation, so each page opens with one short
// fade (turned off when motion is reduced).
export default function AppTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
