import { jsPDF } from "jspdf";
import { format } from "date-fns";
import type { Tour } from "./schemas/tour.schema";
import type { Guide } from "./schemas/guide.schema";
import type { Expense } from "./schemas/expense.schema";
import type { Booking } from "./schemas/booking.schema";
import type { TourPackage } from "./schemas/package.schema";

export function exportGuestListToPDF(tour: Tour, guide: Guide | null): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPos = 20;

  doc.setFontSize(20);
  doc.text("Tour Guest List", pageWidth / 2, yPos, { align: "center" });
  yPos += 15;

  doc.setFontSize(12);
  doc.setFont(undefined as any, "bold");
  doc.text(tour.name, 20, yPos);
  yPos += 8;

  doc.setFont(undefined as any, "normal");
  doc.setFontSize(10);
  doc.text(`Date: ${format(new Date(tour.date), "MMMM dd, yyyy")}`, 20, yPos);
  yPos += 6;
  doc.text(`Time: ${tour.startTime} - ${tour.endTime}`, 20, yPos);
  yPos += 6;
  doc.text(`Meeting Point: ${tour.meetingPoint}`, 20, yPos);
  yPos += 6;

  if (guide) {
    doc.text(
      `Guide: ${guide.firstName} ${guide.lastName} (${guide.phone})`,
      20,
      yPos
    );
    yPos += 6;
  }

  doc.text(
    `Participants: ${tour.participants.length} / ${tour.maxParticipants}`,
    20,
    yPos
  );
  yPos += 15;

  if (tour.participants.length > 0) {
    doc.setFont(undefined as any, "bold");
    doc.setFontSize(12);
    doc.text("Guest List", 20, yPos);
    yPos += 10;

    doc.setFontSize(9);
    doc.text("#", 20, yPos);
    doc.text("Name", 30, yPos);
    doc.text("Phone", 100, yPos);
    doc.text("Special Requirements", 145, yPos);
    yPos += 5;

    doc.setLineWidth(0.5);
    doc.line(20, yPos, pageWidth - 20, yPos);
    yPos += 5;

    doc.setFont(undefined as any, "normal");
    tour.participants.forEach((participant, index) => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }

      doc.text((index + 1).toString(), 20, yPos);
      doc.text(participant.name, 30, yPos);
      doc.text(participant.phone || "N/A", 100, yPos);

      const requirements = participant.specialRequirements || "None";
      const maxWidth = 45;
      const splitRequirements = doc.splitTextToSize(requirements, maxWidth);

      if (splitRequirements.length > 1) {
        doc.text(splitRequirements[0], 145, yPos);
        yPos += 5;
        for (let i = 1; i < splitRequirements.length; i++) {
          doc.text(splitRequirements[i], 145, yPos);
          yPos += 5;
        }
      } else {
        doc.text(requirements, 145, yPos);
        yPos += 6;
      }
    });
  } else {
    doc.setFont(undefined as any, "normal");
    doc.text("No participants registered yet.", 20, yPos);
  }

  yPos += 15;
  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  doc.text(
    `Generated on ${format(new Date(), "MMMM dd, yyyy 'at' HH:mm")}`,
    pageWidth / 2,
    yPos,
    { align: "center" }
  );

  const fileName = `guest-list-${tour.name
    .toLowerCase()
    .replace(/\s+/g, "-")}-${format(new Date(tour.date), "yyyy-MM-dd")}.pdf`;

  doc.save(fileName);
}

export function exportPLReportToPDF(
  expenses: Expense[],
  bookings: Booking[],
  dateRange: { from: Date; to: Date }
): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPos = 20;

  doc.setFontSize(20);
  doc.text("Profit & Loss Report", pageWidth / 2, yPos, { align: "center" });
  yPos += 10;

  doc.setFontSize(10);
  doc.setTextColor(128, 128, 128);
  doc.text(
    `Period: ${format(dateRange.from, "MMM dd, yyyy")} - ${format(dateRange.to, "MMM dd, yyyy")}`,
    pageWidth / 2,
    yPos,
    { align: "center" }
  );
  yPos += 15;
  doc.setTextColor(0, 0, 0);

  const totalRevenue = bookings.reduce(
    (sum, booking) => sum + booking.totalPrice,
    0
  );

  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  const expensesByCategory: Record<string, number> = {};
  expenses.forEach((expense) => {
    if (!expensesByCategory[expense.category]) {
      expensesByCategory[expense.category] = 0;
    }
    expensesByCategory[expense.category] += expense.amount;
  });

  doc.setFontSize(14);
  doc.setFont(undefined as any, "bold");
  doc.text("Summary", 20, yPos);
  yPos += 10;

  doc.setFontSize(11);
  doc.setFont(undefined as any, "normal");

  doc.setFillColor(240, 253, 244);
  doc.rect(20, yPos - 5, pageWidth - 40, 8, "F");
  doc.text("Revenue:", 25, yPos);
  doc.text(
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "UZS",
    }).format(totalRevenue),
    pageWidth - 25,
    yPos,
    { align: "right" }
  );
  yPos += 10;

  doc.setFillColor(254, 242, 242);
  doc.rect(20, yPos - 5, pageWidth - 40, 8, "F");
  doc.text("Total Expenses:", 25, yPos);
  doc.text(
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "UZS",
    }).format(totalExpenses),
    pageWidth - 25,
    yPos,
    { align: "right" }
  );
  yPos += 10;

  doc.setFont(undefined as any, "bold");
  doc.setFillColor(
    netProfit >= 0 ? 240 : 254,
    netProfit >= 0 ? 253 : 242,
    netProfit >= 0 ? 244 : 242
  );
  doc.rect(20, yPos - 5, pageWidth - 40, 8, "F");
  doc.text("Net Profit:", 25, yPos);
  doc.text(
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "UZS",
    }).format(netProfit),
    pageWidth - 25,
    yPos,
    { align: "right" }
  );
  yPos += 8;

  doc.setFont(undefined as any, "normal");
  doc.text(`Profit Margin: ${profitMargin.toFixed(2)}%`, 25, yPos);
  yPos += 15;

  doc.setFont(undefined as any, "bold");
  doc.setFontSize(14);
  doc.text("Expenses by Category", 20, yPos);
  yPos += 10;

  doc.setFont(undefined as any, "normal");
  doc.setFontSize(10);

  Object.entries(expensesByCategory)
    .sort(([, a], [, b]) => b - a)
    .forEach(([category, amount]) => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }

      const categoryLabel =
        category.charAt(0).toUpperCase() + category.slice(1).replace(/_/g, " ");
      const percentage = totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0;

      doc.text(categoryLabel, 25, yPos);
      doc.text(`${percentage.toFixed(1)}%`, 100, yPos);
      doc.text(
        new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "UZS",
        }).format(amount),
        pageWidth - 25,
        yPos,
        { align: "right" }
      );
      yPos += 7;
    });

  yPos += 10;

  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  doc.text(
    `Generated on ${format(new Date(), "MMMM dd, yyyy 'at' HH:mm")}`,
    pageWidth / 2,
    yPos,
    { align: "center" }
  );

  const fileName = `pl-report-${format(dateRange.from, "yyyy-MM-dd")}-to-${format(dateRange.to, "yyyy-MM-dd")}.pdf`;

  doc.save(fileName);
}

export function exportPackageToPDF(pkg: TourPackage): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPos = 20;

  doc.setFontSize(20);
  doc.text("Tour Package Details", pageWidth / 2, yPos, { align: "center" });
  yPos += 15;

  doc.setFontSize(16);
  doc.setFont(undefined as any, "bold");
  doc.text(pkg.name, 20, yPos);
  yPos += 10;

  doc.setFontSize(10);
  doc.setFont(undefined as any, "normal");
  doc.setTextColor(128, 128, 128);
  doc.text(`Package ID: ${pkg.id}`, 20, yPos);
  yPos += 6;
  doc.text(`Status: ${pkg.status.toUpperCase()}`, 20, yPos);
  yPos += 10;
  doc.setTextColor(0, 0, 0);

  if (pkg.description) {
    doc.setFontSize(11);
    const descLines = doc.splitTextToSize(pkg.description, pageWidth - 40);
    doc.text(descLines, 20, yPos);
    yPos += descLines.length * 6 + 5;
  }

  doc.setFontSize(12);
  doc.setFont(undefined as any, "bold");
  doc.text("Trip Information", 20, yPos);
  yPos += 8;

  doc.setFontSize(10);
  doc.setFont(undefined as any, "normal");
  doc.text(`Destination: ${pkg.destination}`, 25, yPos);
  yPos += 6;
  doc.text(
    `Duration: ${pkg.duration} days (${format(new Date(pkg.startDate), "MMM dd, yyyy")} - ${format(new Date(pkg.endDate), "MMM dd, yyyy")})`,
    25,
    yPos
  );
  yPos += 6;
  doc.text(`Max Participants: ${pkg.maxParticipants}`, 25, yPos);
  yPos += 10;

  if (pkg.charterFlights && pkg.charterFlights.length > 0) {
    doc.setFont(undefined as any, "bold");
    doc.setFontSize(12);
    doc.text(`Flights (${pkg.charterFlights.length})`, 20, yPos);
    yPos += 8;

    doc.setFontSize(9);
    doc.setFont(undefined as any, "normal");
    pkg.charterFlights.forEach((flight, index) => {
      if (yPos > 260) {
        doc.addPage();
        yPos = 20;
      }

      doc.text(`${index + 1}. Flight ID: ${flight.flightId}`, 25, yPos);
      yPos += 5;
      doc.text(
        `   Seats: ${flight.seatsBooked} | Booking Date: ${format(new Date(flight.bookingDate), "MMM dd")}`,
        25,
        yPos
      );
      yPos += 5;
      doc.text(`   Price: $${flight.totalPrice} ($${flight.pricePerSeat}/seat)`, 25, yPos);
      yPos += 7;
    });
  }

  if (pkg.hotelIds.length > 0) {
    if (yPos > 260) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFont(undefined as any, "bold");
    doc.setFontSize(12);
    doc.text(`Hotels (${pkg.hotelIds.length})`, 20, yPos);
    yPos += 8;

    doc.setFontSize(10);
    doc.setFont(undefined as any, "normal");
    doc.text(`${pkg.hotelIds.length} hotel(s) included`, 25, yPos);
    yPos += 10;
  }

  if (yPos > 240) {
    doc.addPage();
    yPos = 20;
  }

  doc.setFont(undefined as any, "bold");
  doc.setFontSize(14);
  doc.text("Pricing Breakdown", 20, yPos);
  yPos += 10;

  doc.setFontSize(10);
  doc.setFont(undefined as any, "normal");

  const pricingItems = [
    { label: "Flights Cost", value: pkg.pricing.flightCost },
    { label: "Hotels Cost", value: pkg.pricing.hotelCost },
    { label: "Transfers Cost", value: pkg.pricing.transferCost },
    { label: "Visas Cost", value: pkg.pricing.visaCost },
    { label: "Meals Cost", value: pkg.pricing.mealsCost },
    { label: "Extras Cost", value: pkg.pricing.extrasCost },
  ];

  pricingItems.forEach((item) => {
    doc.text(item.label, 25, yPos);
    doc.text(`$${item.value.toFixed(2)}`, pageWidth - 25, yPos, {
      align: "right",
    });
    yPos += 6;
  });

  doc.setLineWidth(0.5);
  doc.line(25, yPos, pageWidth - 25, yPos);
  yPos += 6;

  doc.setFont(undefined as any, "bold");
  doc.text("Total Cost", 25, yPos);
  doc.text(`$${pkg.pricing.totalCost.toFixed(2)}`, pageWidth - 25, yPos, {
    align: "right",
  });
  yPos += 8;

  doc.setFont(undefined as any, "normal");
  doc.setTextColor(0, 150, 0);
  doc.text(`Margin (${pkg.pricing.marginPercent}%)`, 25, yPos);
  doc.text(`+$${pkg.pricing.marginAmount.toFixed(2)}`, pageWidth - 25, yPos, {
    align: "right",
  });
  yPos += 6;
  doc.setTextColor(0, 0, 0);

  doc.line(25, yPos, pageWidth - 25, yPos);
  yPos += 6;

  doc.setFont(undefined as any, "bold");
  doc.text("Total Price", 25, yPos);
  doc.text(`$${pkg.pricing.totalPrice.toFixed(2)}`, pageWidth - 25, yPos, {
    align: "right",
  });
  yPos += 8;

  if (pkg.pricing.discount > 0) {
    doc.setFont(undefined as any, "normal");
    doc.setTextColor(200, 0, 0);
    doc.text(
      `Discount (${pkg.pricing.discountType === "percent" ? `${pkg.pricing.discount}%` : `$${pkg.pricing.discount}`})`,
      25,
      yPos
    );
    const discountAmount =
      pkg.pricing.discountType === "percent"
        ? (pkg.pricing.totalPrice * pkg.pricing.discount) / 100
        : pkg.pricing.discount;
    doc.text(`-$${discountAmount.toFixed(2)}`, pageWidth - 25, yPos, {
      align: "right",
    });
    yPos += 6;
    doc.setTextColor(0, 0, 0);

    doc.line(25, yPos, pageWidth - 25, yPos);
    yPos += 6;
  }

  doc.setFont(undefined as any, "bold");
  doc.setFontSize(12);
  doc.setFillColor(240, 253, 244);
  doc.rect(20, yPos - 5, pageWidth - 40, 10, "F");
  doc.text("FINAL PRICE", 25, yPos);
  doc.text(`$${pkg.pricing.finalPrice.toFixed(2)}`, pageWidth - 25, yPos, {
    align: "right",
  });
  yPos += 15;

  if (pkg.inclusions.length > 0 && yPos < 250) {
    doc.setFont(undefined as any, "bold");
    doc.setFontSize(11);
    doc.text("Inclusions", 20, yPos);
    yPos += 6;

    doc.setFont(undefined as any, "normal");
    doc.setFontSize(9);
    pkg.inclusions.forEach((item) => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
      doc.text(`• ${item}`, 25, yPos);
      yPos += 5;
    });
    yPos += 5;
  }

  if (pkg.exclusions.length > 0 && yPos < 250) {
    doc.setFont(undefined as any, "bold");
    doc.setFontSize(11);
    doc.text("Exclusions", 20, yPos);
    yPos += 6;

    doc.setFont(undefined as any, "normal");
    doc.setFontSize(9);
    pkg.exclusions.forEach((item) => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
      doc.text(`• ${item}`, 25, yPos);
      yPos += 5;
    });
  }

  if (yPos > 250) {
    doc.addPage();
    yPos = 20;
  } else {
    yPos = 280;
  }

  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  doc.text(
    `Generated on ${format(new Date(), "MMMM dd, yyyy 'at' HH:mm")}`,
    pageWidth / 2,
    yPos,
    { align: "center" }
  );

  const fileName = `package-${pkg.name.toLowerCase().replace(/\s+/g, "-")}-${format(new Date(), "yyyy-MM-dd")}.pdf`;

  doc.save(fileName);
}
