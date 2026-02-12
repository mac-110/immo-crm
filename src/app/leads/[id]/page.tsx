"use client";

import { use, useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScoreBadge } from "@/components/score-badge";
import { StatusBadge } from "@/components/status-badge";
import { LeadForm } from "@/components/lead-form";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Edit,
  Mail,
  Phone,
  Globe,
  MapPin,
  ExternalLink,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

const typeIcons: Record<string, string> = {
  email: "📧",
  call: "📞",
  note: "📝",
  meeting: "🤝",
};

export default function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const lead = useQuery(api.leads.get, {
    id: id as Id<"leads">,
  });
  const interactions = useQuery(api.interactions.listByLead, {
    leadId: id as Id<"leads">,
  });
  const createInteraction = useMutation(api.interactions.create);

  const [showEdit, setShowEdit] = useState(false);
  const [showAddInteraction, setShowAddInteraction] = useState(false);
  const [interaction, setInteraction] = useState({
    type: "note",
    subject: "",
    content: "",
  });

  if (!lead) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const handleAddInteraction = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createInteraction({
        leadId: id as Id<"leads">,
        type: interaction.type,
        subject: interaction.subject || undefined,
        content: interaction.content || undefined,
      });
      toast.success("Interaction added");
      setShowAddInteraction(false);
      setInteraction({ type: "note", subject: "", content: "" });
    } catch {
      toast.error("Failed to add interaction");
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/leads">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{lead.name}</h1>
            <ScoreBadge score={lead.score} />
            <StatusBadge status={lead.status} />
          </div>
          {lead.company && (
            <p className="text-gray-500 text-sm mt-1">{lead.company}</p>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowEdit(true)}>
          <Edit className="h-4 w-4 mr-1" /> Edit
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contact Info */}
        <Card className="border-0 shadow-sm lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Contact Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {lead.email && (
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-gray-400" />
                <a
                  href={`mailto:${lead.email}`}
                  className="text-blue-600 hover:underline"
                >
                  {lead.email}
                </a>
              </div>
            )}
            {lead.phone && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-gray-400" />
                <a
                  href={`tel:${lead.phone}`}
                  className="text-gray-700 hover:underline"
                >
                  {lead.phone}
                </a>
              </div>
            )}
            {lead.website && (
              <div className="flex items-center gap-2 text-sm">
                <Globe className="h-4 w-4 text-gray-400" />
                <a
                  href={lead.website}
                  target="_blank"
                  className="text-blue-600 hover:underline truncate"
                >
                  {lead.website}
                </a>
              </div>
            )}
            {lead.address && (
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-gray-400" />
                <span className="text-gray-700">{lead.address}</span>
              </div>
            )}
            <Separator />
            <div className="text-sm">
              <span className="text-gray-500">Source: </span>
              <span className="font-medium">{lead.source}</span>
            </div>
            {lead.sourceUrl && (
              <a
                href={lead.sourceUrl}
                target="_blank"
                className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
              >
                <ExternalLink className="h-3 w-3" /> Source Link
              </a>
            )}
            {lead.tags && lead.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-2">
                {lead.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
            {lead.notes && (
              <>
                <Separator />
                <div>
                  <p className="text-xs text-gray-500 mb-1">Notes</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                    {lead.notes}
                  </p>
                </div>
              </>
            )}
            <Separator />
            <div className="text-xs text-gray-400">
              Created: {new Date(lead.createdAt).toLocaleDateString()}
              <br />
              Updated: {new Date(lead.updatedAt).toLocaleDateString()}
            </div>
          </CardContent>
        </Card>

        {/* Timeline */}
        <Card className="border-0 shadow-sm lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Timeline</CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowAddInteraction(true)}
            >
              <Plus className="h-4 w-4 mr-1" /> Add
            </Button>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px]">
              {interactions && interactions.length > 0 ? (
                <div className="space-y-4">
                  {interactions.map((i) => (
                    <div key={i._id} className="flex gap-3">
                      <span className="text-lg mt-0.5">
                        {typeIcons[i.type] || "📌"}
                      </span>
                      <div className="flex-1 border-l-2 border-gray-100 pl-4 pb-4">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">
                            {i.type}
                          </Badge>
                          <span className="text-xs text-gray-400">
                            {new Date(i.createdAt).toLocaleString()}
                          </span>
                        </div>
                        {i.subject && (
                          <p className="text-sm font-medium text-gray-900 mt-1">
                            {i.subject}
                          </p>
                        )}
                        {i.content && (
                          <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">
                            {i.content}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400 text-center py-8">
                  No interactions yet
                </p>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Edit Dialog */}
      <Dialog open={showEdit} onOpenChange={setShowEdit}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Lead</DialogTitle>
          </DialogHeader>
          <LeadForm lead={lead} onClose={() => setShowEdit(false)} />
        </DialogContent>
      </Dialog>

      {/* Add Interaction Dialog */}
      <Dialog open={showAddInteraction} onOpenChange={setShowAddInteraction}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Interaction</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddInteraction} className="space-y-4">
            <div>
              <Label>Type</Label>
              <Select
                value={interaction.type}
                onValueChange={(v) =>
                  setInteraction({ ...interaction, type: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="call">Call</SelectItem>
                  <SelectItem value="note">Note</SelectItem>
                  <SelectItem value="meeting">Meeting</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Subject</Label>
              <Input
                value={interaction.subject}
                onChange={(e) =>
                  setInteraction({ ...interaction, subject: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Content</Label>
              <Textarea
                value={interaction.content}
                onChange={(e) =>
                  setInteraction({ ...interaction, content: e.target.value })
                }
                rows={4}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowAddInteraction(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Add</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
