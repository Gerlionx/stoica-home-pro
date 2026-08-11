import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { formatGbp, unitLabel, type PriceUnit } from "@/lib/money";

export type QuotePdfLine = {
  description: string;
  unit: string;
  quantity: number;
  unitAmountPence: number;
  lineTotalPence: number;
};

export type QuotePdfModel = {
  quoteNumber: string;
  status: string;
  createdAt: Date | string;
  validUntil?: Date | string | null;
  customerName: string;
  customerEmail?: string | null;
  customerPhone?: string | null;
  customerArea?: string;
  customerPostcode?: string | null;
  jobSummary: string;
  intro: string;
  notes: string;
  totalPence: number;
  lines: QuotePdfLine[];
  business: {
    name: string;
    ownerName: string;
    phoneLabel: string;
    email: string;
    addressLine1?: string | null;
    addressCity?: string | null;
    addressPostcode?: string | null;
  } | null;
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 40,
    paddingBottom: 48,
    paddingHorizontal: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#1c1a16",
  },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 24 },
  brand: { fontSize: 16, fontFamily: "Helvetica-Bold", letterSpacing: 1, textTransform: "uppercase" },
  muted: { color: "#5c574e", marginTop: 3, lineHeight: 1.4 },
  title: { fontSize: 22, fontFamily: "Helvetica-Bold", marginTop: 28, marginBottom: 6 },
  sectionTitle: { fontSize: 11, fontFamily: "Helvetica-Bold", marginTop: 22, marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 },
  box: { borderWidth: 1, borderColor: "#d9d2c6", padding: 12, marginTop: 8 },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#d9d2c6",
    paddingBottom: 6,
    marginTop: 8,
    fontFamily: "Helvetica-Bold",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eee8dd",
    paddingVertical: 7,
  },
  colDesc: { width: "46%" },
  colUnit: { width: "16%" },
  colQty: { width: "12%", textAlign: "right" },
  colPrice: { width: "13%", textAlign: "right" },
  colTotal: { width: "13%", textAlign: "right" },
  totalRow: { marginTop: 14, alignItems: "flex-end" },
  totalLabel: { fontSize: 10, color: "#5c574e" },
  totalValue: { fontSize: 16, fontFamily: "Helvetica-Bold", marginTop: 2 },
  footer: { position: "absolute", left: 40, right: 40, bottom: 28, color: "#5c574e", fontSize: 8 },
});

function fmtDate(value?: Date | string | null) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function QuotePdfDocument({ model }: { model: QuotePdfModel }) {
  const business = model.business;
  const address = [business?.addressLine1, business?.addressCity, business?.addressPostcode].filter(Boolean).join(", ");

  return (
    <Document title={`${model.quoteNumber} — ${business?.name ?? "Stoica Home Services"}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.row}>
          <View>
            <Text style={styles.brand}>{business?.name ?? "Stoica Home Services"}</Text>
            <Text style={styles.muted}>{business?.ownerName ?? "Alin Stoica"}</Text>
            {address ? <Text style={styles.muted}>{address}</Text> : null}
            <Text style={styles.muted}>{business?.phoneLabel ?? ""}</Text>
            <Text style={styles.muted}>{business?.email ?? ""}</Text>
          </View>
          <View>
            <Text style={{ textAlign: "right", fontFamily: "Helvetica-Bold" }}>{model.quoteNumber}</Text>
            <Text style={{ ...styles.muted, textAlign: "right" }}>Issued {fmtDate(model.createdAt)}</Text>
            <Text style={{ ...styles.muted, textAlign: "right" }}>Valid until {fmtDate(model.validUntil)}</Text>
            <Text style={{ ...styles.muted, textAlign: "right" }}>Status: {model.status}</Text>
          </View>
        </View>

        <Text style={styles.title}>Quotation</Text>
        <Text style={styles.muted}>Prepared for {model.customerName}</Text>

        <Text style={styles.sectionTitle}>Customer</Text>
        <View style={styles.box}>
          <Text>{model.customerName}</Text>
          {model.customerPhone ? <Text style={styles.muted}>{model.customerPhone}</Text> : null}
          {model.customerEmail ? <Text style={styles.muted}>{model.customerEmail}</Text> : null}
          <Text style={styles.muted}>
            {[model.customerArea, model.customerPostcode].filter(Boolean).join(" · ") || "Area not provided"}
          </Text>
        </View>

        {model.intro ? (
          <>
            <Text style={styles.sectionTitle}>Introduction</Text>
            <Text style={styles.muted}>{model.intro}</Text>
          </>
        ) : null}

        {model.jobSummary ? (
          <>
            <Text style={styles.sectionTitle}>Job summary</Text>
            <Text style={styles.muted}>{model.jobSummary}</Text>
          </>
        ) : null}

        <Text style={styles.sectionTitle}>Line items</Text>
        <View style={styles.tableHeader}>
          <Text style={styles.colDesc}>Description</Text>
          <Text style={styles.colUnit}>Unit</Text>
          <Text style={styles.colQty}>Qty</Text>
          <Text style={styles.colPrice}>Price</Text>
          <Text style={styles.colTotal}>Total</Text>
        </View>
        {model.lines.map((line, index) => (
          <View key={`${line.description}-${index}`} style={styles.tableRow} wrap={false}>
            <Text style={styles.colDesc}>{line.description}</Text>
            <Text style={styles.colUnit}>{unitLabel(line.unit as PriceUnit)}</Text>
            <Text style={styles.colQty}>{line.quantity}</Text>
            <Text style={styles.colPrice}>{formatGbp(line.unitAmountPence)}</Text>
            <Text style={styles.colTotal}>{formatGbp(line.lineTotalPence)}</Text>
          </View>
        ))}

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total (GBP)</Text>
          <Text style={styles.totalValue}>{formatGbp(model.totalPence)}</Text>
        </View>

        {model.notes ? (
          <>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.muted}>{model.notes}</Text>
          </>
        ) : null}

        <Text style={styles.footer}>
          This quotation is an estimate based on the information provided. Final price may be confirmed on site before
          work begins. Prices exclude materials unless listed as line items.
        </Text>
      </Page>
    </Document>
  );
}
