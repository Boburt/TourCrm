"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  Send,
  Save,
  Clock,
  Users,
  Mail
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { EmailCampaign } from "@/lib/schemas/email-campaign.schema";
import { CampaignType, AudienceSegment } from "@/lib/schemas/email-campaign.schema";

const MDEditor = dynamic(
  () => import("@uiw/react-md-editor"),
  { ssr: false }
);

interface CampaignFormProps {
  campaign?: Partial<EmailCampaign>;
  onSubmit: (data: Partial<EmailCampaign>) => Promise<void>;
  onCancel: () => void;
}

export function CampaignForm({ campaign, onSubmit, onCancel }: CampaignFormProps) {
  const [formData, setFormData] = useState<Partial<EmailCampaign>>({
    name: "",
    subject: "",
    type: CampaignType.NEWSLETTER,
    audienceSegment: AudienceSegment.ALL_CLIENTS,
    htmlContent: "",
    fromName: "Tour Adventures",
    fromEmail: "noreply@touradventures.com",
    replyTo: "support@touradventures.com",
    ...campaign
  });
  const [loading, setLoading] = useState(false);
  const [sendOption, setSendOption] = useState<"now" | "later">("now");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  const audienceSegmentLabels: Record<string, string> = {
    [AudienceSegment.ALL_CLIENTS]: "All Clients",
    [AudienceSegment.NEW_CLIENTS]: "New Clients (Last 30 days)",
    [AudienceSegment.VIP_CLIENTS]: "VIP Clients",
    [AudienceSegment.INACTIVE_CLIENTS]: "Inactive Clients",
    [AudienceSegment.BIRTHDAY_MONTH]: "Birthday This Month",
    [AudienceSegment.RECENT_BOOKINGS]: "Recent Bookings"
  };

  const campaignTypeLabels: Record<string, string> = {
    [CampaignType.NEWSLETTER]: "Newsletter",
    [CampaignType.PROMOTIONAL]: "Promotional",
    [CampaignType.TRANSACTIONAL]: "Transactional",
    [CampaignType.WELCOME]: "Welcome Email",
    [CampaignType.REMINDER]: "Reminder"
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Campaign Details</CardTitle>
          <CardDescription>
            Configure your email campaign settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Campaign Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Summer Sale 2024"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Campaign Type</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
              >
                <SelectTrigger id="type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(campaignTypeLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Email Subject</Label>
            <Input
              id="subject"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              placeholder="e.g., 🌴 Summer Sale: Up to 30% Off!"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="audience">Audience Segment</Label>
            <Select
              value={formData.audienceSegment}
              onValueChange={(value) => setFormData({ ...formData, audienceSegment: value })}
            >
              <SelectTrigger id="audience">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(audienceSegmentLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      {label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fromName">From Name</Label>
              <Input
                id="fromName"
                value={formData.fromName}
                onChange={(e) => setFormData({ ...formData, fromName: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fromEmail">From Email</Label>
              <Input
                id="fromEmail"
                type="email"
                value={formData.fromEmail}
                onChange={(e) => setFormData({ ...formData, fromEmail: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="replyTo">Reply-To Email</Label>
              <Input
                id="replyTo"
                type="email"
                value={formData.replyTo}
                onChange={(e) => setFormData({ ...formData, replyTo: e.target.value })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Email Content</CardTitle>
          <CardDescription>
            Design your email content using the editor
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="html" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="html">HTML Editor</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>
            <TabsContent value="html" className="space-y-2">
              <div data-color-mode="light">
                <MDEditor
                  value={formData.htmlContent}
                  onChange={(value) => setFormData({ ...formData, htmlContent: value || "" })}
                  height={400}
                />
              </div>
            </TabsContent>
            <TabsContent value="preview">
              <div className="border rounded-lg p-4 min-h-[400px] bg-white">
                <div dangerouslySetInnerHTML={{ __html: formData.htmlContent || "" }} />
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Send Options</CardTitle>
          <CardDescription>
            Choose when to send your campaign
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-4">
              <Button
                type="button"
                variant={sendOption === "now" ? "default" : "outline"}
                onClick={() => setSendOption("now")}
                className="flex-1"
              >
                <Send className="mr-2 h-4 w-4" />
                Send Now
              </Button>
              <Button
                type="button"
                variant={sendOption === "later" ? "default" : "outline"}
                onClick={() => setSendOption("later")}
                className="flex-1"
              >
                <Clock className="mr-2 h-4 w-4" />
                Schedule for Later
              </Button>
            </div>

            {sendOption === "later" && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="scheduleDate">Date</Label>
                  <Input
                    id="scheduleDate"
                    type="date"
                    onChange={(e) => {
                      const date = e.target.value;
                      const time = formData.scheduledAt
                        ? formData.scheduledAt.toTimeString().slice(0, 5)
                        : "09:00";
                      setFormData({
                        ...formData,
                        scheduledAt: new Date(`${date}T${time}`)
                      });
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="scheduleTime">Time</Label>
                  <Input
                    id="scheduleTime"
                    type="time"
                    onChange={(e) => {
                      const time = e.target.value;
                      const date = formData.scheduledAt
                        ? formData.scheduledAt.toISOString().slice(0, 10)
                        : new Date().toISOString().slice(0, 10);
                      setFormData({
                        ...formData,
                        scheduledAt: new Date(`${date}T${time}`)
                      });
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? (
            "Saving..."
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Campaign
            </>
          )}
        </Button>
      </div>
    </form>
  );
}