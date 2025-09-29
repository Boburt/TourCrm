"use client";

import { useState, memo } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  DollarSign,
  Calendar,
  MoreVertical,
  User,
  Building,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";
import type { Opportunity, OpportunityStage } from "@/lib/schemas";
import { stageConfig } from "@/lib/schemas/opportunity.schema";
import { cn } from "@/lib/utils";

interface PipelineBoardProps {
  opportunities: Opportunity[];
  onStageChange: (opportunityId: string, newStage: OpportunityStage) => void;
  onEdit?: (opportunity: Opportunity) => void;
  onDelete?: (opportunityId: string) => void;
}

const OpportunityCard = memo(function OpportunityCard({
  opportunity,
  isDragging,
  onEdit,
  onDelete,
}: {
  opportunity: Opportunity;
  isDragging?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: opportunity.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isOverdue = opportunity.closeDate < new Date() &&
    !["closed_won", "closed_lost"].includes(opportunity.stage);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "touch-none",
        isDragging && "opacity-50"
      )}
    >
      <Card
        className={cn(
          "cursor-grab hover:shadow-md transition-shadow",
          isOverdue && "border-red-500"
        )}
        {...attributes}
        {...listeners}
      >
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start">
            <CardTitle className="text-sm font-semibold line-clamp-2">
              {opportunity.name}
            </CardTitle>
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="icon" className="h-6 w-6">
                  <MoreVertical className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem onClick={onEdit}>
                  Edit opportunity
                </DropdownMenuItem>
                <DropdownMenuItem>View details</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={onDelete}
                  className="text-red-600"
                >
                  Delete opportunity
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <DollarSign className="h-3 w-3 text-muted-foreground" />
              <span className="font-semibold">
                ${opportunity.amount.toLocaleString()}
              </span>
            </div>
            <Badge variant="outline" className="text-xs">
              {opportunity.probability}%
            </Badge>
          </div>

          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span>Close: {format(opportunity.closeDate, "MMM dd, yyyy")}</span>
            {isOverdue && (
              <AlertCircle className="h-3 w-3 text-red-500 ml-1" />
            )}
          </div>

          {opportunity.client && (
            <div className="flex items-center gap-1 text-xs">
              <Building className="h-3 w-3 text-muted-foreground" />
              <span className="truncate">{opportunity.client.name}</span>
            </div>
          )}

          {opportunity.assignedTo && (
            <div className="flex items-center gap-2 mt-2">
              <Avatar className="h-6 w-6">
                <AvatarImage src={opportunity.assignedTo.avatar} />
                <AvatarFallback className="text-xs">
                  {opportunity.assignedTo.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground truncate">
                {opportunity.assignedTo.name}
              </span>
            </div>
          )}

          {opportunity.tags && opportunity.tags.length > 0 && (
            <div className="flex gap-1 flex-wrap">
              {opportunity.tags.slice(0, 2).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
              {opportunity.tags.length > 2 && (
                <Badge variant="secondary" className="text-xs">
                  +{opportunity.tags.length - 2}
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
});

const StageColumn = memo(function StageColumn({
  stage,
  opportunities,
  onEdit,
  onDelete,
}: {
  stage: OpportunityStage;
  opportunities: Opportunity[];
  onEdit?: (opportunity: Opportunity) => void;
  onDelete?: (opportunityId: string) => void;
}) {
  const config = stageConfig[stage];
  const totalValue = opportunities.reduce((sum, opp) => sum + opp.amount, 0);

  return (
    <div className="flex-1 min-w-[300px] bg-muted/30 rounded-lg">
      <div className="p-4 border-b bg-background/50">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className={cn("w-2 h-2 rounded-full", config.color)} />
            <h3 className="font-semibold">{config.label}</h3>
            <Badge variant="secondary" className="ml-auto">
              {opportunities.length}
            </Badge>
          </div>
        </div>
        <div className="text-sm text-muted-foreground">
          ${totalValue.toLocaleString()}
        </div>
      </div>
      <ScrollArea className="h-[calc(100vh-300px)]">
        <div className="p-4 space-y-3">
          <SortableContext
            items={opportunities.map((o) => o.id)}
            strategy={verticalListSortingStrategy}
          >
            {opportunities.map((opportunity) => (
              <OpportunityCard
                key={opportunity.id}
                opportunity={opportunity}
                onEdit={() => onEdit?.(opportunity)}
                onDelete={() => onDelete?.(opportunity.id)}
              />
            ))}
          </SortableContext>
          {opportunities.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No opportunities in this stage
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
});

export const PipelineBoard = memo(function PipelineBoard({
  opportunities,
  onStageChange,
  onEdit,
  onDelete,
}: PipelineBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const stages: OpportunityStage[] = [
    "prospecting",
    "qualification",
    "needs_analysis",
    "value_proposition",
    "proposal",
    "negotiation",
    "closed_won",
    "closed_lost",
  ];

  const opportunitiesByStage = stages.reduce((acc, stage) => {
    acc[stage] = opportunities.filter((opp) => opp.stage === stage);
    return acc;
  }, {} as Record<OpportunityStage, Opportunity[]>);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setActiveId(null);
      return;
    }

    const activeOpportunity = opportunities.find((o) => o.id === active.id);
    if (!activeOpportunity) {
      setActiveId(null);
      return;
    }

    // Find which stage the item was dropped in
    let targetStage: OpportunityStage | null = null;
    for (const stage of stages) {
      if (stage === over.id || opportunitiesByStage[stage].some((o) => o.id === over.id)) {
        targetStage = stage;
        break;
      }
    }

    if (targetStage && targetStage !== activeOpportunity.stage) {
      onStageChange(activeOpportunity.id, targetStage);
    }

    setActiveId(null);
  };

  const activeOpportunity = activeId
    ? opportunities.find((o) => o.id === activeId)
    : null;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {stages.map((stage) => (
          <StageColumn
            key={stage}
            stage={stage}
            opportunities={opportunitiesByStage[stage]}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
      <DragOverlay>
        {activeOpportunity && (
          <OpportunityCard
            opportunity={activeOpportunity}
            isDragging
          />
        )}
      </DragOverlay>
    </DndContext>
  );
});