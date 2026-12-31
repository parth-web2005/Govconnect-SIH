import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/unauthorized")({
  head: () => ({
    meta: [
      { title: "Access denied — GovConnect" },
      { name: "description", content: "You do not have permission to view this section of the platform." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Access denied — GovConnect" },
      { property: "og:description", content: "Your role does not permit access to this section." },
    ],
  }),
  component: Unauthorized,
});

function Unauthorized() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md space-y-4 text-center">
        <span className="inline-grid size-12 place-items-center rounded-full bg-destructive/10 text-destructive">
          <ShieldAlert className="size-6" aria-hidden />
        </span>
        <h1 className="text-xl font-semibold">Access denied</h1>
        <p className="text-sm text-muted-foreground">
          Your role does not permit access to this section. Sign in with an account that has the
          required permissions.
        </p>
        <div className="flex justify-center gap-2">
          <Button asChild>
            <Link to="/auth/login">Sign in</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/">Go home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
