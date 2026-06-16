"use server";

import { createHash, randomUUID } from "node:crypto";
import { insertIdeaRow } from "@/lib/serverIdeas";
import { getRequestUser } from "@/lib/serverAuth";

function hasNumber(value) {
  return /\d/.test(value ?? "");
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value ?? "");
}

function scoreIdea(form) {
  const notes = [];
  let score = 0;

  if ((form.hook ?? "").trim().length >= 40) {
    score += 20;
  } else {
    notes.push("Hook should be at least 40 characters and specific.");
  }

  if (hasNumber(form.marketSize)) {
    score += 20;
  } else {
    notes.push("Market size should include a number.");
  }

  if ((form.howItWorks ?? "").trim().length >= 100) {
    score += 20;
  } else {
    notes.push("How-it-works needs at least 100 characters.");
  }

  if ((form.fullDetail ?? "").trim().length >= 150) {
    score += 20;
  } else {
    notes.push("Full detail needs at least 150 characters.");
  }

  if (validEmail(form.contactEmail)) {
    score += 20;
  } else {
    notes.push("Contact email must be valid.");
  }

  const verdict =
    score >= 85 ? "approved" :
    score >= 60 ? "review" :
    "needs_work";

  return { score, verdict, notes: notes.slice(0, 3) };
}

function humanTimestamp(iso) {
  return new Date(iso).toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export async function submitIdeaAction(form) {
  const user = await getRequestUser();
  const timestamp = new Date().toISOString();
  const raw = JSON.stringify({
    ...form,
    userId: user?.id ?? "demo-submitter",
    timestamp,
  });
  const hash = createHash("sha256").update(raw).digest("hex");
  const certificateId = `CLX-${timestamp.slice(0, 4)}-${hash.slice(0, 8).toUpperCase()}`;
  const id = `idea-${randomUUID()}`;
  const screen = scoreIdea(form);

  const row = {
    id,
    user_id: user?.id ?? "demo-submitter",
    type: form.type,
    sector: form.sector,
    hook: form.hook,
    market_size: form.marketSize,
    stage: form.stage,
    certificate_id: certificateId,
    hash,
    timestamp,
    quality_score: screen.score,
    tier1_content: {
      howItWorks: form.howItWorks,
      whyExistingFail: form.whyExistingFail,
      creatorBackground: form.creatorBackground,
      earlyEvidence: form.earlyEvidence,
    },
    tier2_content: {
      fullDetail: form.fullDetail,
      seeking: form.seeking,
      askingPrice: form.askingPrice,
      roadmap: form.roadmap,
      contactEmail: form.contactEmail,
    },
  };

  const idea = await insertIdeaRow(row);

  return {
    idea,
    screen,
    certificate: {
      hash,
      certificateId,
      timestamp,
      timestampHuman: humanTimestamp(timestamp),
    },
  };
}
