// IMPORTANT: generateAuthorshipRecord is async — it returns a Promise.
// Always await it inside a useEffect and store the result in state.
// Never render the return value directly; doing so will show [object Promise].

export async function generateAuthorshipRecord(idea) {
  const raw = idea.hook + idea.type + idea.sector + new Date().toISOString();

  const encoded = new TextEncoder().encode(raw);
  const buffer = await crypto.subtle.digest("SHA-256", encoded);

  const hash = [...new Uint8Array(buffer)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  const certificateId = "CLX-" + hash.slice(0, 8).toUpperCase();

  const now = new Date();
  const timestamp = now.toISOString();
  const timestampHuman = now.toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return { hash, certificateId, timestamp, timestampHuman };
}
