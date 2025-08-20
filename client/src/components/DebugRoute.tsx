import { useLocation } from "@tanstack/react-router";

export function DebugRoute() {
  const location = useLocation();

  return (
    <div className="p-4 bg-zinc-900 border border-zinc-700 rounded-lg">
      <h3 className="text-white font-semibold mb-2">Debug Info:</h3>
      <p className="text-zinc-300">Current pathname: {location.pathname}</p>
      <p className="text-zinc-300">Full href: {location.href}</p>
    </div>
  );
}
