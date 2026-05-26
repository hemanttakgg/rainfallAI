export const sampleInputs = [
  {
    label: "Express API",
    value: `router.post("/api/invoices", requireUser, async (req, res) => {
  const invoice = await invoiceService.create({
    customerId: req.body.customerId,
    lineItems: req.body.lineItems,
  })

  res.status(201).json({ invoice })
})`,
  },
  {
    label: "SQL Schema",
    value: `CREATE TABLE organizations (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  plan text NOT NULL DEFAULT 'starter'
);

CREATE TABLE projects (
  id uuid PRIMARY KEY,
  organization_id uuid REFERENCES organizations(id),
  slug text UNIQUE NOT NULL
);`,
  },
  {
    label: "React Component",
    value: `type BillingPanelProps = {
  plan: "free" | "pro" | "enterprise"
  onUpgrade: () => Promise<void>
}

export function BillingPanel({ plan, onUpgrade }: BillingPanelProps) {
  const [loading, setLoading] = useState(false)
  return <section>{plan}</section>
}`,
  },
]
