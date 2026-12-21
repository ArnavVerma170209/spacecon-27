import { LoaderIcon } from "lucide-react";

export default function Loading() {
  return (
    <div
      className="flex h-screen w-screen items-center justify-center bg-background"
      role="status"
      aria-label="Loading"
    >
      <LoaderIcon
        className="h-6 w-6 animate-spin text-white"
        aria-hidden="true"
      />
    </div>
  );
}
