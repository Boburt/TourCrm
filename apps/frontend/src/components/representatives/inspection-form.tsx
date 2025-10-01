"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Camera, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import {
  CreateInspectionSchema,
  type CreateInspection,
  InspectionStatusSchema,
} from "@/lib/schemas/representative.schema";
import {
  createInspection,
  updateInspection,
} from "@/app/actions/representatives.actions";
import type { Inspection } from "@/lib/schemas/representative.schema";

interface InspectionFormProps {
  representativeId: string;
  hotelId: string;
  roomId: string;
  inspection?: Inspection;
  onSuccess?: () => void;
}

export function InspectionForm({
  representativeId,
  hotelId,
  roomId,
  inspection,
  onSuccess,
}: InspectionFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(false);
  const [issues, setIssues] = React.useState<
    Array<{
      type: "cleaning" | "maintenance" | "amenity" | "other";
      description: string;
      priority: "low" | "medium" | "high" | "urgent";
    }>
  >(inspection?.issues || []);

  const form = useForm({
    resolver: zodResolver(CreateInspectionSchema),
    defaultValues: inspection
      ? {
          representativeId: inspection.representativeId,
          hotelId: inspection.hotelId,
          roomId: inspection.roomId,
          date: inspection.date,
          status: inspection.status,
          cleanliness: inspection.cleanliness,
          amenities: inspection.amenities,
          maintenance: inspection.maintenance,
          overallRating: inspection.overallRating,
          issues: inspection.issues,
          photos: inspection.photos,
          notes: inspection.notes,
          nextInspectionDate: inspection.nextInspectionDate,
        }
      : {
          representativeId,
          hotelId,
          roomId,
          date: new Date(),
          status: "clean",
          cleanliness: 5,
          amenities: 5,
          maintenance: 5,
          overallRating: 5,
          issues: [],
          photos: [],
          notes: "",
        },
  });

  const watchCleanliness = form.watch("cleanliness");
  const watchAmenities = form.watch("amenities");
  const watchMaintenance = form.watch("maintenance");

  React.useEffect(() => {
    const avg = Math.round(
      ((watchCleanliness || 0) + (watchAmenities || 0) + (watchMaintenance || 0)) / 3
    );
    form.setValue("overallRating", avg);
  }, [watchCleanliness, watchAmenities, watchMaintenance, form]);

  const onSubmit = async (data: CreateInspection) => {
    setIsLoading(true);
    try {
      const result = inspection
        ? await updateInspection({ ...data, id: inspection.id })
        : await createInspection(data);

      if (result.success) {
        toast.success(
          inspection
            ? "Inspection updated successfully"
            : "Inspection created successfully"
        );
        onSuccess?.();
        router.push("/dashboard/inspections");
      } else {
        toast.error(result.error || "Failed to save inspection");
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const addIssue = () => {
    const newIssue = {
      type: "other" as const,
      description: "",
      priority: "medium" as const,
      resolved: false,
    };
    const currentIssues = form.getValues("issues") || [];
    form.setValue("issues", [...currentIssues, newIssue]);
  };

  const removeIssue = (index: number) => {
    const currentIssues = form.getValues("issues") || [];
    form.setValue(
      "issues",
      currentIssues.filter((_, i) => i !== index)
    );
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Inspection Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Overall Status *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    disabled={isLoading}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {InspectionStatusSchema.options.map((status) => (
                        <SelectItem key={status} value={status}>
                          <Badge
                            variant={status === "clean" ? "default" : "outline"}
                          >
                            {status.replace("_", " ").toUpperCase()}
                          </Badge>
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
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Inspection Date</FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      disabled={isLoading}
                      value={
                        field.value instanceof Date
                          ? field.value.toISOString().split("T")[0]
                          : ""
                      }
                      onChange={(e) => field.onChange(new Date(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ratings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="cleanliness"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>Cleanliness</FormLabel>
                    <Badge variant="outline">{field.value} / 5</Badge>
                  </div>
                  <FormControl>
                    <Slider
                      min={1}
                      max={5}
                      step={1}
                      value={[field.value || 0]}
                      onValueChange={(value) => field.onChange(value[0])}
                      disabled={isLoading}
                      className="w-full"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="amenities"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>Amenities</FormLabel>
                    <Badge variant="outline">{field.value} / 5</Badge>
                  </div>
                  <FormControl>
                    <Slider
                      min={1}
                      max={5}
                      step={1}
                      value={[field.value || 0]}
                      onValueChange={(value) => field.onChange(value[0])}
                      disabled={isLoading}
                      className="w-full"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="maintenance"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>Maintenance</FormLabel>
                    <Badge variant="outline">{field.value} / 5</Badge>
                  </div>
                  <FormControl>
                    <Slider
                      min={1}
                      max={5}
                      step={1}
                      value={[field.value || 0]}
                      onValueChange={(value) => field.onChange(value[0])}
                      disabled={isLoading}
                      className="w-full"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="overallRating"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>Overall Rating (Calculated)</FormLabel>
                    <Badge>{field.value} / 5</Badge>
                  </div>
                  <FormDescription>
                    Automatically calculated from the above ratings
                  </FormDescription>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Issues</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addIssue}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Issue
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {form.watch("issues")?.map((issue, index) => (
              <Card key={index}>
                <CardContent className="pt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Issue #{index + 1}</h4>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeIssue(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name={`issues.${index}.type`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Type</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                            disabled={isLoading}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="cleaning">Cleaning</SelectItem>
                              <SelectItem value="maintenance">
                                Maintenance
                              </SelectItem>
                              <SelectItem value="amenity">Amenity</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`issues.${index}.priority`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Priority</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                            disabled={isLoading}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="low">Low</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="high">High</SelectItem>
                              <SelectItem value="urgent">Urgent</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name={`issues.${index}.description`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describe the issue..."
                            disabled={isLoading}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            ))}

            {(!form.watch("issues") || form.watch("issues")?.length === 0) && (
              <div className="text-center py-8 text-muted-foreground">
                No issues reported. Click &quot;Add Issue&quot; to report a
                problem.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Additional Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Additional notes about the inspection..."
                      className="min-h-[100px]"
                      disabled={isLoading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="nextInspectionDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Next Inspection Date</FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      disabled={isLoading}
                      value={
                        field.value instanceof Date
                          ? field.value.toISOString().split("T")[0]
                          : ""
                      }
                      onChange={(e) => field.onChange(new Date(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <FormLabel>Photos</FormLabel>
              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                <Camera className="mx-auto h-12 w-12 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  Photo upload functionality (mock)
                </p>
                <p className="text-xs text-muted-foreground">
                  In production, this would allow uploading inspection photos
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isLoading}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="flex-1">
            {isLoading
              ? "Saving..."
              : inspection
                ? "Update Inspection"
                : "Create Inspection"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
