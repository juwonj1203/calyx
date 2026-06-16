export function isSchoolDomain(email) {
  const domain = (email ?? "").split("@")[1]?.toLowerCase().trim();
  if (!domain) return false;

  // US universities and colleges (.edu)
  if (domain.endsWith(".edu")) return true;

  // International .edu.XX patterns (e.g. .edu.au, .edu.sg, .edu.cn)
  if (/\.edu\.[a-z]{2}$/.test(domain)) return true;

  // .ac.XX patterns (UK, Japan, Korea, India, NZ, ZA, etc.)
  if (/\.ac\.[a-z]{2}$/.test(domain)) return true;

  // US K-12 districts (.k12.xx.us)
  if (domain.includes(".k12.")) return true;

  // UK schools
  if (domain.endsWith(".sch.uk")) return true;

  return false;
}
