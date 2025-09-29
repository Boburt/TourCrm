"use client";

import { useState } from "react";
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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  MoreHorizontal,
  Phone,
  Mail,
  Building,
  Calendar,
  DollarSign,
  UserCheck,
  UserX,
  RefreshCw,
  Trash,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Lead, LeadStatus, LeadSource } from "@/lib/schemas";
import { useTypedTranslations } from "@/lib/i18n";

interface LeadsTableProps {
  leads: Lead[];
  onEdit?: (lead: Lead) => void;
  onDelete?: (id: string) => void;
  onConvert?: (lead: Lead) => void;
  onBulkAction?: (ids: string[], action: string) => void;
}

const statusColors: Record<LeadStatus, string> = {
  new: "bg-blue-500",
  contacted: "bg-yellow-500",
  qualified: "bg-green-500",
  unqualified: "bg-gray-500",
  converted: "bg-purple-500",
  lost: "bg-red-500",
};

const sourceIcons: Record<LeadSource, string> = {
  website: "🌐",
  social_media: "📱",
  email: "📧",
  phone: "📞",
  referral: "👥",
  event: "🎪",
  advertisement: "📢",
  other: "📋",
};

export function LeadsTable({
  leads,
  onEdit,
  onDelete,
  onConvert,
  onBulkAction,
}: LeadsTableProps) {
  const leadsT = useTypedTranslations('leads');
  const commonT = useTypedTranslations('common');
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedLeads(leads.map((lead) => lead.id));
    } else {
      setSelectedLeads([]);
    }
  };

  const handleSelectLead = (leadId: string, checked: boolean) => {
    if (checked) {
      setSelectedLeads([...selectedLeads, leadId]);
    } else {
      setSelectedLeads(selectedLeads.filter((id) => id !== leadId));
    }
  };

  const handleBulkAction = (action: string) => {
    if (onBulkAction && selectedLeads.length > 0) {
      onBulkAction(selectedLeads, action);
      setSelectedLeads([]);
    }
  };

  return (
    <div className="space-y-4">
      {selectedLeads.length > 0 && (
        <div className="flex items-center gap-2 p-4 bg-muted/50 rounded-lg">
          <span className="text-sm font-medium">
            {selectedLeads.length} {leadsT('leadsSelected')}
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleBulkAction("qualify")}
          >
            <UserCheck className="h-4 w-4 mr-1" />
            {leadsT('markQualified')}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleBulkAction("unqualify")}
          >
            <UserX className="h-4 w-4 mr-1" />
            {leadsT('markUnqualified')}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleBulkAction("assign")}
          >
            <RefreshCw className="h-4 w-4 mr-1" />
            {leadsT('reassign')}
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => handleBulkAction("delete")}
          >
            <Trash className="h-4 w-4 mr-1" />
            {commonT('delete')}
          </Button>
        </div>
      )}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40px]">
                <Checkbox
                  checked={
                    leads.length > 0 && selectedLeads.length === leads.length
                  }
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead>{leadsT('lead')}</TableHead>
              <TableHead>{leadsT('company')}</TableHead>
              <TableHead>{leadsT('source')}</TableHead>
              <TableHead>{commonT('status')}</TableHead>
              <TableHead>{leadsT('assignedTo')}</TableHead>
              <TableHead>{leadsT('budget')}</TableHead>
              <TableHead>{leadsT('created')}</TableHead>
              <TableHead className="text-right">{commonT('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.map((lead) => (
              <TableRow key={lead.id}>
                <TableCell>
                  <Checkbox
                    checked={selectedLeads.includes(lead.id)}
                    onCheckedChange={(checked) =>
                      handleSelectLead(lead.id, checked as boolean)
                    }
                  />
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <div className="font-medium">
                      {lead.firstName} {lead.lastName}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Mail className="h-3 w-3" />
                      {lead.email}
                    </div>
                    {lead.phone && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Phone className="h-3 w-3" />
                        {lead.phone}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {lead.company && (
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-muted-foreground" />
                      <span>{lead.company}</span>
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <span>{sourceIcons[lead.source]}</span>
                    <span className="capitalize">
                      {lead.source.replace("_", " ")}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={statusColors[lead.status]}>
                    {lead.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {lead.assignedTo && (
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={lead.assignedTo.avatar} />
                        <AvatarFallback>
                          {lead.assignedTo.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm">{lead.assignedTo.name}</span>
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  {lead.budget && (
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-3 w-3 text-muted-foreground" />
                      <span>${lead.budget.toLocaleString()}</span>
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-muted-foreground" />
                    <span className="text-sm">
                      {formatDistanceToNow(lead.createdAt, { addSuffix: true })}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>{commonT('actions')}</DropdownMenuLabel>
                      <DropdownMenuItem
                        onClick={() => onEdit?.(lead)}
                        className="cursor-pointer"
                      >
                        {leadsT('editLead')}
                      </DropdownMenuItem>
                      {lead.status === "qualified" && (
                        <DropdownMenuItem
                          onClick={() => onConvert?.(lead)}
                          className="cursor-pointer"
                        >
                          {leadsT('convertToOpportunity')}
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => onDelete?.(lead.id)}
                        className="cursor-pointer text-red-600"
                      >
                        {leadsT('deleteLead')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}