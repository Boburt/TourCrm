"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Download,
  Edit,
  Archive,
  CheckCircle2,
  Plane,
  Hotel,
  Car,
  Globe,
  Utensils,
  Plus,
  Calendar,
  Users,
  DollarSign,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { TourPackage, PackageStatus } from "@/lib/schemas/package.schema";
import { archivePackage, publishPackage } from "@/app/actions";
import { exportPackageToPDF } from "@/lib/pdf-export";
import { useTypedTranslations } from "@/lib/i18n";

interface PackageDetailsProps {
  pkg: TourPackage;
}

const statusColors: Record<PackageStatus, string> = {
  draft: "bg-gray-500",
  published: "bg-blue-500",
  archived: "bg-orange-500",
  sold: "bg-green-500",
};


export function PackageDetails({ pkg }: PackageDetailsProps) {
  const router = useRouter();
  const [isExporting, setIsExporting] = useState(false);
  const packagesT = useTypedTranslations('packages');
  const commonT = useTypedTranslations('common');

  const statusLabels: Record<PackageStatus, string> = {
    draft: packagesT('draft'),
    published: packagesT('published'),
    archived: packagesT('archived'),
    sold: packagesT('sold'),
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      await exportPackageToPDF(pkg);
      toast.success(packagesT('pdfExportedSuccess'));
    } catch (error) {
      toast.error(packagesT('failedToExportPDF'));
    } finally {
      setIsExporting(false);
    }
  };

  const handlePublish = async () => {
    const result = await publishPackage(pkg.id);
    if (result.success) {
      toast.success(packagesT('packagePublished'));
      router.refresh();
    } else {
      toast.error(result.error || packagesT('failedToPublishPackage'));
    }
  };

  const handleArchive = async () => {
    const result = await archivePackage(pkg.id);
    if (result.success) {
      toast.success(packagesT('packageArchived'));
      router.refresh();
    } else {
      toast.error(result.error || packagesT('failedToArchivePackage'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Badge className={statusColors[pkg.status]}>
          {statusLabels[pkg.status]}
        </Badge>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleExportPDF}
            disabled={isExporting}
          >
            <Download className="mr-2 h-4 w-4" />
            {isExporting ? packagesT('exporting') : packagesT('exportPDF')}
          </Button>
          {pkg.status === "draft" && (
            <Button onClick={handlePublish}>
              <CheckCircle2 className="mr-2 h-4 w-4" />
              {packagesT('publish')}
            </Button>
          )}
          {pkg.status !== "archived" && (
            <Button variant="outline" onClick={handleArchive}>
              <Archive className="mr-2 h-4 w-4" />
              {packagesT('archive')}
            </Button>
          )}
          <Button variant="outline" onClick={() => router.push(`/dashboard/packages/${pkg.id}/edit`)}>
            <Edit className="mr-2 h-4 w-4" />
            {packagesT('edit')}
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{packagesT('destination')}</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pkg.destination}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{packagesT('duration')}</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pkg.duration} {packagesT('days')}</div>
            <p className="text-xs text-muted-foreground">
              {new Date(pkg.startDate).toLocaleDateString()} -{" "}
              {new Date(pkg.endDate).toLocaleDateString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{packagesT('maxParticipants')}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pkg.maxParticipants}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{packagesT('finalPrice')}</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${pkg.pricing.finalPrice.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              {packagesT('margin')}: {pkg.pricing.marginPercent}%
            </p>
          </CardContent>
        </Card>
      </div>

      {pkg.description && (
        <Card>
          <CardHeader>
            <CardTitle>{packagesT('description')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{pkg.description}</p>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="components" className="space-y-4">
        <TabsList>
          <TabsTrigger value="components">{packagesT('components')}</TabsTrigger>
          <TabsTrigger value="pricing">{packagesT('pricing')}</TabsTrigger>
          <TabsTrigger value="details">{packagesT('details')}</TabsTrigger>
        </TabsList>

        <TabsContent value="components" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plane className="h-5 w-5" />
                Flights ({pkg.charterFlights?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(pkg.charterFlights?.length || 0) === 0 ? (
                <p className="text-sm text-muted-foreground">No flights added</p>
              ) : (
                <div className="space-y-4">
                  {(pkg.charterFlights || []).map((flight) => (
                    <div
                      key={flight.id}
                      className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
                    >
                      <div>
                        <p className="font-medium">
                          Flight ID: {flight.flightId}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {flight.seatsBooked} seats booked
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Booking Date: {new Date(flight.bookingDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">${flight.totalPrice}</p>
                        <p className="text-xs text-muted-foreground">${flight.pricePerSeat}/seat</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Hotel className="h-5 w-5" />
                Hotels ({pkg.hotelIds.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pkg.hotelIds.length === 0 ? (
                <p className="text-sm text-muted-foreground">No hotels selected</p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {pkg.hotelIds.length} hotel(s) included
                </p>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Car className="h-5 w-5" />
                  Transfers ({pkg.transfers.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pkg.transfers.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No transfers added</p>
                ) : (
                  <div className="space-y-2">
                    {pkg.transfers.map((transfer) => (
                      <div key={transfer.id} className="text-sm">
                        <p className="font-medium">{transfer.type}</p>
                        <p className="text-muted-foreground">
                          {transfer.from} → {transfer.to}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Visas ({pkg.visas.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pkg.visas.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No visas required</p>
                ) : (
                  <div className="space-y-2">
                    {pkg.visas.map((visa) => (
                      <div key={visa.id} className="text-sm">
                        <p className="font-medium">{visa.country}</p>
                        <p className="text-muted-foreground">
                          {visa.type} - {visa.duration} days
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Utensils className="h-5 w-5" />
                  Meals ({pkg.meals.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pkg.meals.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No meals included</p>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {pkg.meals.length} meal(s) included
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Extra Services ({pkg.extras.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pkg.extras.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No extra services</p>
                ) : (
                  <div className="space-y-2">
                    {pkg.extras.map((extra) => (
                      <div key={extra.id} className="flex justify-between text-sm">
                        <span>{extra.name}</span>
                        <span className="font-medium">
                          ${extra.price * extra.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="pricing">
          <Card>
            <CardHeader>
              <CardTitle>Pricing Breakdown</CardTitle>
              <CardDescription>Detailed cost and pricing information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Flights Cost</span>
                  <span>${pkg.pricing.flightCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Hotels Cost</span>
                  <span>${pkg.pricing.hotelCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Transfers Cost</span>
                  <span>${pkg.pricing.transferCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Visas Cost</span>
                  <span>${pkg.pricing.visaCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Meals Cost</span>
                  <span>${pkg.pricing.mealsCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Extras Cost</span>
                  <span>${pkg.pricing.extrasCost.toFixed(2)}</span>
                </div>

                <Separator />

                <div className="flex justify-between font-semibold">
                  <span>Total Cost</span>
                  <span>${pkg.pricing.totalCost.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-sm text-green-600">
                  <span>Margin ({pkg.pricing.marginPercent}%)</span>
                  <span>+${pkg.pricing.marginAmount.toFixed(2)}</span>
                </div>

                <Separator />

                <div className="flex justify-between font-semibold">
                  <span>Total Price</span>
                  <span>${pkg.pricing.totalPrice.toFixed(2)}</span>
                </div>

                {pkg.pricing.discount > 0 && (
                  <div className="flex justify-between text-sm text-red-600">
                    <span>
                      Discount (
                      {pkg.pricing.discountType === "percent"
                        ? `${pkg.pricing.discount}%`
                        : `$${pkg.pricing.discount}`}
                      )
                    </span>
                    <span>
                      -$
                      {pkg.pricing.discountType === "percent"
                        ? (pkg.pricing.totalPrice * (pkg.pricing.discount / 100)).toFixed(2)
                        : pkg.pricing.discount.toFixed(2)}
                    </span>
                  </div>
                )}

                <Separator className="my-4" />

                <div className="flex justify-between text-xl font-bold text-primary">
                  <span>Final Price</span>
                  <span>${pkg.pricing.finalPrice.toFixed(2)}</span>
                </div>

                <div className="bg-muted p-4 rounded-lg mt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Profit</span>
                    <span className="font-semibold text-green-600">
                      $
                      {(
                        pkg.pricing.finalPrice - pkg.pricing.totalCost
                      ).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="details">
          <div className="grid gap-4">
            {pkg.inclusions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Inclusions</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc list-inside space-y-1">
                    {pkg.inclusions.map((item, index) => (
                      <li key={index} className="text-sm">
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {pkg.exclusions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Exclusions</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc list-inside space-y-1">
                    {pkg.exclusions.map((item, index) => (
                      <li key={index} className="text-sm">
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {pkg.tags.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Tags</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {pkg.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {pkg.cancellationPolicy && (
              <Card>
                <CardHeader>
                  <CardTitle>Cancellation Policy</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {pkg.cancellationPolicy}
                  </p>
                </CardContent>
              </Card>
            )}

            {pkg.termsAndConditions && (
              <Card>
                <CardHeader>
                  <CardTitle>Terms & Conditions</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {pkg.termsAndConditions}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}