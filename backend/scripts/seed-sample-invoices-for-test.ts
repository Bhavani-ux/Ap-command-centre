import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const TEST_EMAIL = 'durgabhavaniborra@lowcodelabs.in';

const samples = [
  {
    messageId: `msg-test-001@lowcodelabs.in`,
    subject: 'LowCodeLabs_Consulting_Nov Invoice',
    invoiceNo: 'INV-2026-1001',
    date: '15-11-2026',
    gstin: '29ABCDE1234F1Z5',
    amount: '8,500.00',
    note: 'auto-approves (AP Clerk tier, <= ₹10k)',
  },
  {
    messageId: `msg-test-002@lowcodelabs.in`,
    subject: 'LowCodeLabs_Platform_Services_Oct-Nov',
    invoiceNo: 'INV-2026-1002',
    date: '18-11-2026',
    gstin: '29ABCDE1234F1Z5',
    amount: '35,000.00',
    note: 'routes to Branch Manager (₹10k–50k tier)',
  },
  {
    messageId: `msg-test-003@lowcodelabs.in`,
    subject: 'LowCodeLabs_Annual_Support_Contract',
    invoiceNo: 'INV-2026-1003',
    date: '20-11-2026',
    gstin: '29ABCDE1234F1Z5',
    amount: '1,20,000.00',
    note: 'exceeds configured tiers, escalates to top approver',
  },
];

async function main() {
  for (const s of samples) {
    const body = `Invoice No: ${s.invoiceNo}\nDate: ${s.date}\nGSTIN: ${s.gstin}\nTotal: Rs. ${s.amount}\nPlease find attached invoice for services rendered.`;

    const existing = await prisma.emailIntake.findUnique({ where: { messageId: s.messageId } });
    if (existing) {
      console.log(`skip (exists): ${s.subject}`);
      continue;
    }

    await prisma.emailIntake.create({
      data: {
        messageId: s.messageId,
        from: TEST_EMAIL,
        to: 'ap.invoices@asianet.co.in',
        subject: s.subject,
        body,
        attachmentCount: 1,
        status: 'received',
        isSuspicious: false,
        receivedAt: new Date(),
      },
    });
    console.log(`created: ${s.subject} — ₹${s.amount} (${s.note})`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
