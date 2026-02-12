import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusColors: Record<string, string> = {
  New: "bg-blue-100 text-blue-700 hover:bg-blue-100",
  Contacted: "bg-orange-100 text-orange-700 hover:bg-orange-100",
  Interested: "bg-purple-100 text-purple-700 hover:bg-purple-100",
  Won: "bg-green-100 text-green-700 hover:bg-green-100",
  Lost: "bg-gray-100 text-gray-500 hover:bg-gray-100",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge
      variant="secondary"
      className={cn("font-medium", statusColors[status] || "")}
    >
      {status}
    </Badge>
  );
}
