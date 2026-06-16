export function screenIdea(idea) {
  let score = 0;
  const notes = [];

  if ((idea.hook ?? "").length >= 15) {
    score += 20;
  } else {
    notes.push("Hook could be more specific — aim for at least 15 characters.");
  }

  if (/[.?!]$/.test((idea.hook ?? "").trim())) {
    score += 10;
  } else {
    notes.push("End your hook with punctuation to make it feel complete.");
  }

  if (/\d|billion|million/i.test(idea.marketSize ?? "")) {
    score += 15;
  } else {
    notes.push("Add detail to your market size estimate — include a number or scale.");
  }

  if ((idea.howItWorks ?? "").length >= 100) {
    score += 20;
  } else {
    notes.push("Expand your 'How It Works' section — 100 characters minimum.");
  }

  if ((idea.fullDetail ?? "").length >= 150) {
    score += 15;
  } else {
    notes.push("Full detail section is too short — add more context for investors.");
  }

  if ((idea.earlyEvidence ?? "").length >= 50) {
    score += 10;
  } else {
    notes.push("Early evidence is thin — even a small pilot result helps.");
  }

  if ((idea.contactEmail ?? "").includes("@")) {
    score += 10;
  } else {
    notes.push("Provide a valid contact email so investors can reach you.");
  }

  const verdict = score >= 85 ? "pass" : score >= 60 ? "review" : "fail";

  return { score, verdict, notes: notes.slice(0, 3) };
}
