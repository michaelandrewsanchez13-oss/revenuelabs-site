const CONTACT = "michael@revenuelabshq.com";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const toggle = document.getElementById("menuToggle");
const mobileNav = document.getElementById("mobile-nav");

function setMenu(open) {
  if (!toggle || !mobileNav) return;
  mobileNav.hidden = !open;
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
  toggle.textContent = open ? "Close" : "Menu";
}

if (toggle && mobileNav) {
  toggle.addEventListener("click", () => setMenu(mobileNav.hidden));
  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });
  window.addEventListener("scroll", () => {
    if (!mobileNav.hidden) setMenu(false);
  }, { passive: true });
}

function detailsText(data) {
  return [
    "RevenueLabs demo request",
    "",
    "Name: " + data.name,
    "Business / Venue: " + data.business,
    "Email: " + data.email,
    "Product Interest: " + data.productInterest,
    "",
    "Message:",
    data.message,
  ].join("\n");
}

function showConfirmation(data, mailto) {
  const host = document.getElementById("formHost");
  if (!host) return;
  const text = detailsText(data);
  host.innerHTML = "";
  const box = document.createElement("div");
  box.className = "formSuccess mailtoFallback";
  box.setAttribute("role", "status");

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Email draft ready";

  const msg = document.createElement("p");
  msg.textContent = "Your email app should open with this request addressed to " + CONTACT + ". If it does not, copy the details and send them to that address.";

  const direct = document.createElement("p");
  const link = document.createElement("a");
  link.href = "mailto:" + CONTACT;
  link.textContent = CONTACT;
  direct.append("Send to ", link, ".");

  const pre = document.createElement("pre");
  pre.textContent = text;

  const actions = document.createElement("div");
  actions.className = "heroActions";

  const openMail = document.createElement("a");
  openMail.className = "btn btnPrimary";
  openMail.href = mailto;
  openMail.innerHTML = "<span>Open email draft</span><span aria-hidden=\"true\">→</span>";

  const copy = document.createElement("button");
  copy.className = "btn btnSecondary";
  copy.type = "button";
  copy.innerHTML = "<span>Copy details</span><span aria-hidden=\"true\">→</span>";

  const again = document.createElement("button");
  again.className = "btn btnSecondary";
  again.type = "button";
  again.innerHTML = "<span>Send another request</span><span aria-hidden=\"true\">→</span>";

  const status = document.createElement("p");
  status.className = "copyStatus";
  status.setAttribute("aria-live", "polite");

  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = "Details copied.";
    } catch {
      status.textContent = "Copy failed. Select the details above and copy them.";
    }
  });

  again.addEventListener("click", () => window.location.reload());

  actions.append(openMail, copy, again);
  box.append(eyebrow, msg, direct, pre, actions, status);
  host.append(box);
}

const form = document.getElementById("demoForm");
if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const business = String(data.get("business") || "").trim();
    const email = String(data.get("email") || "").trim();
    const productInterest = String(data.get("productInterest") || "").trim();
    const message = String(data.get("message") || "").trim();
    const error = document.getElementById("formError");

    let problem = "";
    if (!name) problem = "Enter your name.";
    else if (!business) problem = "Enter your business or venue.";
    else if (!email || !EMAIL_PATTERN.test(email)) problem = "Enter a valid email address.";
    else if (!["Expo Voice", "Marisol", "Other"].includes(productInterest)) problem = "Choose a product interest.";
    else if (!message) problem = "Enter a short message.";

    if (problem) {
      if (error) {
        error.hidden = false;
        error.textContent = problem;
      }
      return;
    }
    if (error) error.hidden = true;

    const payload = { name, business, email, productInterest, message };
    const subject = "RevenueLabs demo request: " + productInterest;
    const mailto = "mailto:" + CONTACT + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(detailsText(payload));
    showConfirmation(payload, mailto);
    window.location.href = mailto;
  });
}
