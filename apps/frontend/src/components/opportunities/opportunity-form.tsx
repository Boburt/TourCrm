"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import {
  CreateOpportunitySchema,
  type CreateOpportunity,
  type Opportunity,
  OpportunityStageEnum,
} from "@/lib/schemas";
import { stageConfig } from "@/lib/schemas/opportunity.schema";
import { useTypedTranslations } from "@/lib/i18n";

interface OpportunityFormProps {
  opportunity?: Opportunity;
  leadId?: string;
  onSubmit: (data: CreateOpportunity) => Promise<void>;
  onCancel: () => void;
}

const competitors = [
  "Global Tours Inc",
  "Adventure World",
  "Luxury Escapes",
  "Budget Travel Co",
  "Explorer Tours",
  "Paradise Vacations",
  "Dream Destinations",
  "Elite Travel Group"
];

export function OpportunityForm({
  opportunity,
  leadId,
  onSubmit,
  onCancel,
}: OpportunityFormProps) {
  const opportunitiesT = useTypedTranslations('opportunities');
  const commonT = useTypedTranslations('common');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<CreateOpportunity>({
    resolver: zodResolver(CreateOpportunitySchema),
    defaultValues: opportunity
      ? {
          name: opportunity.name,
          description: opportunity.description || "",
          stage: opportunity.stage,
          probability: opportunity.probability,
          amount: opportunity.amount,
          closeDate: opportunity.closeDate,
          leadId: opportunity.leadId || "",
          clientId: opportunity.clientId || "",
          assignedToId: opportunity.assignedToId,
          notes: opportunity.notes || "",
          competitors: opportunity.competitors,
          products: opportunity.products,
        }
      : {
          name: "",
          description: "",
          stage: "prospecting",
          probability: 10,
          amount: 0,
          closeDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          leadId: leadId || "",
          clientId: "",
          assignedToId: "usr_001",
          notes: "",
          competitors: [],
          products: [],
        },
  });

  const watchStage = form.watch("stage");
  const watchAmount = form.watch("amount");
  const watchProbability = form.watch("probability");

  const handleSubmit = async (data: CreateOpportunity) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStageChange = (stage: any) => {
    const probability = stageConfig[stage as keyof typeof stageConfig].probability;
    form.setValue("stage", stage);
    form.setValue("probability", probability);
  };

  const expectedRevenue = (watchAmount * watchProbability) / 100;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Opportunity Name</FormLabel>
              <FormControl>
                <Input
                  placeholder={opportunitiesT('opportunityNamePlaceholder')}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description (Optional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder={opportunitiesT('opportunityDescriptionPlaceholder')}
                  rows={3}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="stage"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sales Stage</FormLabel>
                <Select
                  onValueChange={handleStageChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={opportunitiesT('selectStage')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {OpportunityStageEnum.options.map((stage) => (
                      <SelectItem key={stage} value={stage}>
                        {stageConfig[stage as keyof typeof stageConfig].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="probability"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Probability (%)</FormLabel>
                <FormControl>
                  <div className="flex items-center gap-2">
                    <Slider
                      value={[field.value]}
                      onValueChange={(value) => field.onChange(value[0])}
                      max={100}
                      step={5}
                      className="flex-1"
                    />
                    <span className="w-12 text-right font-medium">
                      {field.value}%
                    </span>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Deal Amount (USD)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="25000"
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="closeDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Expected Close Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) =>
                        date < new Date(new Date().setHours(0, 0, 0, 0))
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="rounded-lg border p-4 bg-muted/30">
          <div className="text-sm font-medium mb-1">Expected Revenue</div>
          <div className="text-2xl font-bold">
            ${expectedRevenue.toLocaleString()}
          </div>
          <div className="text-xs text-muted-foreground">
            Based on amount × probability
          </div>
        </div>

        <FormField
          control={form.control}
          name="assignedToId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Assigned To</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={opportunitiesT('selectAssignee')} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="usr_001">John Smith</SelectItem>
                  <SelectItem value="usr_002">Sarah Johnson</SelectItem>
                  <SelectItem value="usr_003">Michael Brown</SelectItem>
                  <SelectItem value="usr_004">Emma Wilson</SelectItem>
                  <SelectItem value="usr_005">David Martinez</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="competitors"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Competitors (Optional)</FormLabel>
              <FormDescription>
                Select competitors involved in this opportunity
              </FormDescription>
              <div className="mt-2 space-y-2">
                {competitors.map((competitor) => (
                  <label
                    key={competitor}
                    className="flex items-center space-x-2"
                  >
                    <input
                      type="checkbox"
                      checked={field.value?.includes(competitor)}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        const current = field.value || [];
                        if (checked) {
                          field.onChange([...current, competitor]);
                        } else {
                          field.onChange(
                            current.filter((c) => c !== competitor)
                          );
                        }
                      }}
                    />
                    <span className="text-sm">{competitor}</span>
                  </label>
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes (Optional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Add any additional notes..."
                  rows={4}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? commonT('loading')
              : opportunity
              ? opportunitiesT('updateOpportunity')
              : opportunitiesT('createOpportunity')}
          </Button>
        </div>
      </form>
    </Form>
  );
}