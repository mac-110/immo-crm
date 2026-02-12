"use client";

import { useState, useRef } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScoreBadge } from "@/components/score-badge";
import { StatusBadge } from "@/components/status-badge";
import { LeadForm } from "@/components/lead-form";
import { Plus, Upload, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function LeadsPage() {
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const leads = useQuery(api.leads.list, {
    status: status === "all" ? undefined : status,
    search: search || undefined,
  });
  const importLeads = useMutation(api.leads.importLeads);
  const removeLead = useMutation(api.leads.remove);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const arr = Array.isArray(data) ? data : [data];
      const cleaned = arr.map((l: Record<string, unknown>) => ({
        name: String(l.name || "Unknown"),
        company: l.company ? String(l.company) : undefined,
        email: l.email ? String(l.email) : undefined,
        phone: l.phone ? String(l.phone) : undefined,
        website: l.website ? String(l.website) : undefined,
        address: l.address ? String(l.address) : undefined,
        source: String(l.source || "Web"),
        sourceUrl: l.sourceUrl ? String(l.sourceUrl) : undefined,
        score: Math.min(10, Math.max(1, Number(l.score) || 5)),
        status: String(l.status || "New"),
        notes: l.notes ? String(l.notes) : undefined,
        tags: Array.isArray(l.tags) ? l.tags.map(String) : undefined,
      }));
      const count = await importLeads({ leads: cleaned });
      toast.success(`Imported ${count} leads`);
    } catch {
      toast.error("Failed to import JSON");
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Leads</h1>
          <p className="text-sm text-gray-500">
            {leads?.length ?? 0} leads total
          </p>
        </div>
        <div className="flex gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleImport}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="h-4 w-4 mr-1" /> Import
          </Button>
          <Button size="sm" onClick={() => setShowCreate(true)}>
            <Plus className="h-4 w-4 mr-1" /> Add Lead
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search leads..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="New">New</SelectItem>
                <SelectItem value="Contacted">Contacted</SelectItem>
                <SelectItem value="Interested">Interested</SelectItem>
                <SelectItem value="Won">Won</SelectItem>
                <SelectItem value="Lost">Lost</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-0 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Score</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">Company</TableHead>
              <TableHead className="hidden lg:table-cell">Email</TableHead>
              <TableHead className="hidden lg:table-cell">Source</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-10"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads?.map((lead) => (
              <TableRow
                key={lead._id}
                className="cursor-pointer hover:bg-gray-50"
              >
                <TableCell>
                  <ScoreBadge score={lead.score} />
                </TableCell>
                <TableCell>
                  <Link
                    href={`/leads/${lead._id}`}
                    className="font-medium text-gray-900 hover:text-blue-600"
                  >
                    {lead.name}
                  </Link>
                  {lead.phone && (
                    <p className="text-xs text-gray-400">{lead.phone}</p>
                  )}
                </TableCell>
                <TableCell className="hidden md:table-cell text-gray-600">
                  {lead.company || "—"}
                </TableCell>
                <TableCell className="hidden lg:table-cell text-gray-600 text-sm">
                  {lead.email || "—"}
                </TableCell>
                <TableCell className="hidden lg:table-cell text-gray-600 text-sm">
                  {lead.source}
                </TableCell>
                <TableCell>
                  <StatusBadge status={lead.status} />
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-gray-400 hover:text-red-600"
                    onClick={(e) => {
                      e.preventDefault();
                      if (confirm("Delete this lead?")) {
                        removeLead({ id: lead._id });
                        toast.success("Lead deleted");
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {leads && leads.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-gray-400">
                  No leads found. Add your first lead!
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Create Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Lead</DialogTitle>
          </DialogHeader>
          <LeadForm onClose={() => setShowCreate(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
