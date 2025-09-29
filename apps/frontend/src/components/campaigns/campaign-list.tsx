"use client";

import { useState } from "react";
import { format } from "date-fns";
import {
  Send,
  Clock,
  Eye,
  MousePointer,
  Edit,
  Trash2,
  MoreHorizontal,
  Calendar,
  Users
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { EmailCampaign } from "@/lib/schemas/email-campaign.schema";
import { CampaignStatus } from "@/lib/schemas/email-campaign.schema";
import { useTypedTranslations } from "@/lib/i18n";

interface CampaignListProps {
  campaigns: EmailCampaign[];
  onEdit?: (campaign: EmailCampaign) => void;
  onDelete?: (campaign: EmailCampaign) => void;
  onSend?: (campaign: EmailCampaign) => void;
  onView?: (campaign: EmailCampaign) => void;
}

export function CampaignList({
  campaigns,
  onEdit,
  onDelete,
  onSend,
  onView
}: CampaignListProps) {
  const campaignsT = useTypedTranslations('campaigns');
  const commonT = useTypedTranslations('common');

  const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" }> = {
    [CampaignStatus.DRAFT]: { label: commonT('draft'), variant: "secondary" },
    [CampaignStatus.SCHEDULED]: { label: campaignsT('scheduled'), variant: "outline" },
    [CampaignStatus.SENDING]: { label: campaignsT('sending'), variant: "default" },
    [CampaignStatus.SENT]: { label: campaignsT('sent'), variant: "success" },
    [CampaignStatus.PAUSED]: { label: campaignsT('paused'), variant: "destructive" },
    [CampaignStatus.CANCELLED]: { label: commonT('cancelled'), variant: "destructive" }
  };
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Campaign</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Audience</TableHead>
            <TableHead>Performance</TableHead>
            <TableHead>Schedule</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {campaigns.map((campaign) => (
            <TableRow key={campaign.id}>
              <TableCell>
                <div>
                  <p className="font-medium">{campaign.name}</p>
                  <p className="text-sm text-muted-foreground">{campaign.subject}</p>
                </div>
              </TableCell>
              <TableCell className="capitalize">
                {campaign.type.replace('_', ' ')}
              </TableCell>
              <TableCell>
                <Badge variant={statusConfig[campaign.status]?.variant || "default"}>
                  {statusConfig[campaign.status]?.label || campaign.status}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>{campaign.audienceCount.toLocaleString()}</span>
                </div>
              </TableCell>
              <TableCell>
                {campaign.status === CampaignStatus.SENT ? (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm">
                      <Eye className="h-3 w-3" />
                      <span>{campaign.openRate.toFixed(1)}% opens</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <MousePointer className="h-3 w-3" />
                      <span>{campaign.clickRate.toFixed(1)}% clicks</span>
                    </div>
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">-</span>
                )}
              </TableCell>
              <TableCell>
                {campaign.scheduledAt ? (
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-3 w-3" />
                    <span>{format(campaign.scheduledAt, "MMM d, h:mm a")}</span>
                  </div>
                ) : campaign.sentAt ? (
                  <div className="text-sm text-muted-foreground">
                    Sent {format(campaign.sentAt, "MMM d")}
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">-</span>
                )}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {onView && (
                      <DropdownMenuItem onClick={() => onView(campaign)}>
                        <Eye className="mr-2 h-4 w-4" />
                        View Analytics
                      </DropdownMenuItem>
                    )}
                    {campaign.status === CampaignStatus.DRAFT && onEdit && (
                      <DropdownMenuItem onClick={() => onEdit(campaign)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </DropdownMenuItem>
                    )}
                    {campaign.status === CampaignStatus.DRAFT && onSend && (
                      <DropdownMenuItem onClick={() => onSend(campaign)}>
                        <Send className="mr-2 h-4 w-4" />
                        Send Now
                      </DropdownMenuItem>
                    )}
                    {onDelete && (
                      <DropdownMenuItem
                        onClick={() => onDelete(campaign)}
                        className="text-red-600"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}