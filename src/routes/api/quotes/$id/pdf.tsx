import { createFileRoute } from "@tanstack/react-router";
import { pdf } from "@react-pdf/renderer";
import { QuotePdfDocument, type QuotePdfModel } from "@/lib/quote-pdf";

export const Route = createFileRoute("/api/quotes/$id/pdf")({
  server: {
    handlers: {
      GET: async ({ params }: { params: { id: string } }) => {
        const { requireAdminSession } = await import("@/lib/admin-guard");
        try {
          await requireAdminSession();
        } catch {
          return new Response("Unauthorized", { status: 401 });
        }

        const { getQuotePdfContext } = await import("@/lib/quotes.server");
        const ctx = await getQuotePdfContext(params.id);
        if (!ctx) return new Response("Not found", { status: 404 });

        const model: QuotePdfModel = {
          quoteNumber: ctx.quote.quoteNumber,
          status: ctx.quote.status,
          createdAt: ctx.quote.createdAt,
          validUntil: ctx.quote.validUntil,
          customerName: ctx.quote.customerName,
          customerEmail: ctx.quote.customerEmail,
          customerPhone: ctx.quote.customerPhone,
          customerArea: ctx.quote.customerArea,
          customerPostcode: ctx.quote.customerPostcode,
          jobSummary: ctx.quote.jobSummary,
          intro: ctx.quote.intro,
          notes: ctx.quote.notes,
          totalPence: ctx.quote.totalPence,
          lines: ctx.quote.lines,
          business: ctx.business
            ? {
                name: ctx.business.name,
                ownerName: ctx.business.ownerName,
                phoneLabel: ctx.business.phoneLabel,
                email: ctx.business.email,
                addressLine1: ctx.business.addressLine1,
                addressCity: ctx.business.addressCity,
                addressPostcode: ctx.business.addressPostcode,
              }
            : null,
        };

        const blob = await pdf(<QuotePdfDocument model={model} />).toBlob();
        const buffer = Buffer.from(await blob.arrayBuffer());
        const filename = `${ctx.quote.quoteNumber}.pdf`;
        return new Response(buffer, {
          status: 200,
          headers: {
            "content-type": "application/pdf",
            "content-disposition": `attachment; filename="${filename}"`,
            "cache-control": "no-store",
          },
        });
      },
    },
  },
});
