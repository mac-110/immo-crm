import { cn } from "@/lib/utils";

export function ScoreBadge({ score }: { score: number }) {
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold",
        score >= 8
          ? "bg-green-100 text-green-700"
          : score >= 5
            ? "bg-yellow-100 text-yellow-700"
            : "bg-red-100 text-red-700"
      )}
    >
      {score}
    </div>
  );
}
