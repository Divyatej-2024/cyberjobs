// Credentials must remain on a trusted server. No browser-side API secrets.
async function fetchJobs() {
  const output = document.getElementById("jobs");
  const query = document.getElementById("search").value.trim() || "cyber security";
  output.textContent = "Loading jobs…";
  try {
    const response = await fetch("/api/jobs?" + new URLSearchParams({ what: query }));
    if (!response.ok) throw new Error("Job service unavailable");
    const data = await response.json();
    if (!Array.isArray(data.results)) throw new Error("Invalid response");
    output.replaceChildren();
    for (const job of data.results) {
      const card = document.createElement("article");
      card.className = "job";
      const heading = document.createElement("h3");
      heading.textContent = String(job.title || "Untitled role");
      try {
        const url = new URL(job.redirect_url);
        if (url.protocol === "https:") {
          const link = document.createElement("a");
          link.href = url.href;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = heading.textContent;
          heading.replaceChildren(link);
        }
      } catch {}
      const detail = document.createElement("p");
      detail.textContent = [job.company?.display_name, job.location?.display_name].filter(Boolean).join(" — ");
      const salary = document.createElement("p");
      const formatGBP = value => typeof value === "number" && Number.isFinite(value) ? new Intl.NumberFormat("en-GB", { style:"currency", currency:"GBP", maximumFractionDigits:0 }).format(value) : "Not listed";
      salary.textContent = "Advertised salary: " + formatGBP(job.salary_min) + " – " + formatGBP(job.salary_max);
      const description = document.createElement("p");
      description.textContent = String(job.description || "").slice(0, 200);
      card.append(heading, detail, salary, description);
      output.append(card);
    }
    if (!data.results.length) output.textContent = "No matching jobs found.";
  } catch {
    output.textContent = "Job service unavailable. A configured server-side job API is required.";
  }
}
