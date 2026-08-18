import type { Plan } from "./enums.js";

export interface PricingPlan {
  id: Plan;
  name: string;
  priceMonthly: number;
  priceLabel: string;
  maxEmployees: number | null;
  features: string[];
  cta: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    priceMonthly: 99000,
    priceLabel: "Rp 99.000 / bulan",
    maxEmployees: 25,
    features: ["Hingga 25 karyawan", "Absensi selfie + GPS", "Rekap harian & bulanan", "Ekspor CSV/Excel"],
    cta: "Pilih Starter",
  },
  {
    id: "growth",
    name: "Growth",
    priceMonthly: 199000,
    priceLabel: "Rp 199.000 / bulan",
    maxEmployees: 100,
    features: ["Hingga 100 karyawan", "Semua fitur Starter", "Izin & koreksi approval", "Notifikasi & pengingat"],
    cta: "Pilih Growth",
  },
  {
    id: "scale",
    name: "Scale",
    priceMonthly: 399000,
    priceLabel: "Rp 399.000 / bulan",
    maxEmployees: null,
    features: ["Karyawan tak terbatas", "Semua fitur Growth", "Prioritas support", "Retensi foto 1 tahun"],
    cta: "Pilih Scale",
  },
];
