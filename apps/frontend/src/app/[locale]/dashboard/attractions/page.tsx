"use client";

import { useState, useEffect } from "react";
import { useTypedTranslations } from "@/lib/i18n";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AttractionsTable } from "@/components/tours/attractions-table";
import { getAttractions, deleteAttraction } from "@/app/actions";
import { Attraction } from "@/lib/schemas/tour.schema";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function AttractionsPage() {
  const toursT = useTypedTranslations('tours');
  const commonT = useTypedTranslations('common');

  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [attractionToDelete, setAttractionToDelete] = useState<string | null>(
    null
  );

  useEffect(() => {
    loadAttractions();
  }, []);

  const loadAttractions = async () => {
    setLoading(true);
    const result = await getAttractions();
    if (result.success) {
      setAttractions(result.data);
    }
    setLoading(false);
  };

  const handleView = (attraction: Attraction) => {
    console.log("View:", attraction);
  };

  const handleEdit = (attraction: Attraction) => {
    console.log("Edit:", attraction);
  };

  const handleDeleteClick = (id: string) => {
    setAttractionToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!attractionToDelete) return;

    const result = await deleteAttraction(attractionToDelete);

    if (result.success) {
      toast.success(`${commonT('delete')} ${commonT('success')}`);
      loadAttractions();
    } else {
      toast.error(result.error || `${commonT('error')}: ${commonT('delete')}`);
    }

    setDeleteDialogOpen(false);
    setAttractionToDelete(null);
  };

  if (loading) {
    return (
      <div className="container mx-auto">
        <div className="flex items-center justify-center h-64">
          <p>Loading attractions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Attractions Database</h1>
          <p className="text-muted-foreground">
            Manage tourist attractions and points of interest
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Attraction
        </Button>
      </div>

      <AttractionsTable
        data={attractions}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              attraction from the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
