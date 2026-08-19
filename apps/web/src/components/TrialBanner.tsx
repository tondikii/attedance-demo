/**
 * Trial countdown banner (F-13). Shows "Sisa X hari" from mockCompany.
 * Hidden when the trial has expired (the overlay in Layout takes over).
 */

import { Show } from "solid-js";
import { mockCompany } from "../mock/data";
import { AlertIcon } from "./icons";

export function TrialBanner() {
  return (
    <Show when={!mockCompany.trialExpired}>
      <div class="trial-banner">
        <AlertIcon size={16} />
        <span>
          Trial Anda tersisa <strong>{mockCompany.trialDaysLeft} hari</strong>.{" "}
          <a href="/billing">Pilih paket sekarang</a> agar layanan tidak terhenti.
        </span>
      </div>
    </Show>
  );
}
