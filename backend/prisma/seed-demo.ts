import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  PaymentMethod,
  PaymentStatus,
  PrismaClient,
  ReservationStatus,
} from "@prisma/client";

for (const filename of [".env.local", ".env"]) {
  const filePath = path.resolve(__dirname, "..", filename);
  if (fs.existsSync(filePath)) {
    dotenv.config({ path: filePath });
  }
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL must be set to seed demo data.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

function dateOffset(daysFromToday: number): Date {
  const now = new Date();
  const utc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + daysFromToday,
  );
  return new Date(utc);
}

const DEMO_LEADS = [
  {
    id: "demo-lead-01",
    name: "Aarav Malhotra",
    email: "aarav.malhotra@example.com",
    phone: "+91 98390 11234",
    subject: "Corporate stay block (5 nights)",
    interest: "Executive Premium · 5 nights",
    message:
      "Need 3 Executive Premium rooms for visiting audit directors next week with airport pickup and GST invoice.",
    source: "Corporate desk",
    status: "NEW",
  },
  {
    id: "demo-lead-02",
    name: "Meera Singhania",
    email: "meera.singhania@example.com",
    phone: "+91 98391 44890",
    subject: "Family suite inquiry for weekend",
    interest: "MVR Executive Premium Suite · Weekend",
    message:
      "Travelling with family for a wedding in Civil Lines. Could you share availability for MVR Executive Premium Suite with an extra bed?",
    source: "Contact form",
    status: "CONTACTED",
  },
  {
    id: "demo-lead-03",
    name: "Rohan Kapoor",
    email: "rohan.kapoor@example.com",
    phone: "+91 97920 66512",
    subject: "Long stay tariff quote",
    interest: "Executive Premium Suite · 10 nights",
    message:
      "Looking for a quiet suite with dedicated workspace and breakfast included for a 10-night consulting assignment in Kanpur.",
    source: "WhatsApp",
    status: "QUOTED",
  },
  {
    id: "demo-lead-04",
    name: "Neha Verma",
    email: "neha.verma@example.com",
    phone: "+91 99350 77218",
    subject: "Anniversary dinner + suite stay",
    interest: "MVR Executive Premium Suite · 2 nights",
    message:
      "Would love late check-out at 2 PM and a quiet balcony suite for our anniversary weekend.",
    source: "Contact form",
    status: "WON",
  },
  {
    id: "demo-lead-05",
    name: "Siddharth Tiwari",
    email: "siddharth.tiwari@example.com",
    phone: "+91 94150 33091",
    subject: "Group booking for conference delegates",
    interest: "Executive Premium · 4 rooms",
    message:
      "Checking rates for 4 rooms for 2 nights; delegates decided to stay near the railway station instead.",
    source: "Direct call",
    status: "LOST",
  },
] as const;

const DEMO_RESERVATIONS = [
  {
    id: "demo-booking-01",
    reference: "GS-DEMO01",
    roomSlug: "executive-premium",
    guestName: "Ananya Sharma",
    guestEmail: "ananya.sharma@example.com",
    guestPhone: "+91 98390 55101",
    checkInOffset: 2,
    nights: 2,
    guestsCount: 2,
    status: ReservationStatus.CONFIRMED,
    paymentMethod: PaymentMethod.UPI,
    paymentStatus: PaymentStatus.PAID,
    specialRequests: "High floor preferred, early airport drop inquiry.",
  },
  {
    id: "demo-booking-02",
    reference: "GS-DEMO02",
    roomSlug: "executive-premium-suite",
    guestName: "Vikramaditya Rao",
    guestEmail: "vikram.rao@example.com",
    guestPhone: "+91 98112 77820",
    checkInOffset: 4,
    nights: 3,
    guestsCount: 1,
    status: ReservationStatus.REQUESTED,
    paymentMethod: PaymentMethod.PAY_AT_HOTEL,
    paymentStatus: PaymentStatus.PENDING,
    specialRequests: "Quiet desk setup for video calls.",
  },
  {
    id: "demo-booking-03",
    reference: "GS-DEMO03",
    roomSlug: "mvr-executive-premium-suite",
    guestName: "Priya & Kabir Mehta",
    guestEmail: "priya.mehta@example.com",
    guestPhone: "+91 99100 84219",
    checkInOffset: 6,
    nights: 2,
    guestsCount: 2,
    status: ReservationStatus.CONFIRMED,
    paymentMethod: PaymentMethod.CREDIT_CARD,
    paymentStatus: PaymentStatus.PAID,
    specialRequests: "Late check-in around 9:30 PM; anniversary welcome note.",
  },
  {
    id: "demo-booking-04",
    reference: "GS-DEMO04",
    roomSlug: "executive-premium",
    guestName: "Devansh Awasthi",
    guestEmail: "devansh.awasthi@example.com",
    guestPhone: "+91 94501 22984",
    checkInOffset: 9,
    nights: 1,
    guestsCount: 1,
    status: ReservationStatus.REQUESTED,
    paymentMethod: PaymentMethod.PHONEPE,
    paymentStatus: PaymentStatus.PENDING,
    specialRequests: "Vegetarian breakfast preference.",
  },
  {
    id: "demo-booking-05",
    reference: "GS-DEMO05",
    roomSlug: "executive-premium-suite",
    guestName: "Ishita Sengupta",
    guestEmail: "ishita.sengupta@example.com",
    guestPhone: "+91 98301 64012",
    checkInOffset: 12,
    nights: 3,
    guestsCount: 2,
    status: ReservationStatus.CANCELLED,
    paymentMethod: PaymentMethod.GOOGLE_PAY,
    paymentStatus: PaymentStatus.REFUNDED,
    specialRequests: "Extra pillows.",
    cancelReason: "Travel dates rescheduled by guest.",
  },
] as const;

async function main() {
  const rooms = await prisma.room.findMany({
    select: { id: true, slug: true, singleRate: true, doubleRate: true },
  });
  const roomBySlug = new Map(rooms.map((room) => [room.slug, room]));

  for (const lead of DEMO_LEADS) {
    await prisma.contactInquiry.upsert({
      where: { id: lead.id },
      update: {
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        subject: lead.subject,
        interest: lead.interest,
        message: lead.message,
        source: lead.source,
        status: lead.status,
      },
      create: {
        id: lead.id,
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        subject: lead.subject,
        interest: lead.interest,
        message: lead.message,
        source: lead.source,
        status: lead.status,
      },
    });
  }

  let seededBookings = 0;
  for (const item of DEMO_RESERVATIONS) {
    const room = roomBySlug.get(item.roomSlug);
    if (!room) {
      console.warn(`Skipping ${item.reference}: room "${item.roomSlug}" not found.`);
      continue;
    }

    const nightlyRate = item.guestsCount === 1 ? room.singleRate : room.doubleRate;
    const totalAmount = nightlyRate * item.nights;
    const checkInDate = dateOffset(item.checkInOffset);
    const checkOutDate = dateOffset(item.checkInOffset + item.nights);
    const cancelledAt = item.status === ReservationStatus.CANCELLED ? new Date() : null;
    const cancelReason = "cancelReason" in item ? item.cancelReason : null;
    const paidAt = item.paymentStatus === PaymentStatus.PAID ? new Date() : null;

    await prisma.booking.upsert({
      where: { reference: item.reference },
      update: {
        roomId: room.id,
        guestName: item.guestName,
        guestEmail: item.guestEmail,
        guestPhone: item.guestPhone,
        checkInDate,
        checkOutDate,
        guestsCount: item.guestsCount,
        totalAmount,
        status: item.status,
        specialRequests: item.specialRequests,
        cancelledAt,
        cancelReason,
      },
      create: {
        id: item.id,
        reference: item.reference,
        roomId: room.id,
        guestName: item.guestName,
        guestEmail: item.guestEmail,
        guestPhone: item.guestPhone,
        checkInDate,
        checkOutDate,
        guestsCount: item.guestsCount,
        totalAmount,
        status: item.status,
        specialRequests: item.specialRequests,
        cancelledAt,
        cancelReason,
      },
    });

    await prisma.payment.upsert({
      where: { bookingId: item.id },
      update: {
        amount: totalAmount,
        currency: "INR",
        method: item.paymentMethod,
        status: item.paymentStatus,
        paidAt,
      },
      create: {
        id: `${item.id}-payment`,
        bookingId: item.id,
        amount: totalAmount,
        currency: "INR",
        method: item.paymentMethod,
        status: item.paymentStatus,
        paidAt,
      },
    });

    seededBookings += 1;
  }

  console.log(
    `Successfully seeded ${DEMO_LEADS.length} leads and ${seededBookings} reservations.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
