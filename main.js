const CONTACT = "michael@cvwchef.com";
const FORM_ENDPOINT = "https://formsubmit.co/ajax/michael@cvwchef.com";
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

const judgeFrame = document.getElementById("judgeFrame");
const previewLoading = document.getElementById("previewLoading");
if (judgeFrame && previewLoading) {
  const hideLoading = () => {
    previewLoading.hidden = true;
  };
  judgeFrame.addEventListener("load", hideLoading);
  window.setTimeout(hideLoading, 12000);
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

function mailtoFor(data) {
  const subject = "RevenueLabs Demo Request";
  return "mailto:" + CONTACT + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(detailsText(data));
}

function showSuccess() {
  const host = document.getElementById("formHost");
  if (!host) return;
  host.innerHTML = "";
  const box = document.createElement("div");
  box.className = "formSuccess";
  box.setAttribute("role", "status");

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Request received";

  const msg = document.createElement("p");
  msg.textContent = "Request received — we'll follow up shortly.";

  const again = document.createElement("button");
  again.className = "btn btnSecondary";
  again.type = "button";
  again.innerHTML = "<span>Send another request</span><span aria-hidden=\"true\">→</span>";
  again.addEventListener("click", () => window.location.reload());

  box.append(eyebrow, msg, again);
  host.append(box);
}

function showFallback(data) {
  const host = document.getElementById("formHost");
  if (!host) return;
  const text = detailsText(data);
  const mailto = mailtoFor(data);
  host.innerHTML = "";
  const box = document.createElement("div");
  box.className = "formSuccess mailtoFallback";
  box.setAttribute("role", "status");

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Could not send";

  const msg = document.createElement("p");
  msg.textContent = "The request could not be sent from this page. Copy the details, or open an email draft to " + CONTACT + ".";

  const pre = document.createElement("pre");
  pre.textContent = text;

  const actions = document.createElement("div");
  actions.className = "heroActions";

  const copy = document.createElement("button");
  copy.className = "btn btnPrimary";
  copy.type = "button";
  copy.innerHTML = "<span>Copy details</span><span aria-hidden=\"true\">→</span>";

  const openMail = document.createElement("a");
  openMail.className = "btn btnSecondary";
  openMail.href = mailto;
  openMail.innerHTML = "<span>Open email draft</span><span aria-hidden=\"true\">→</span>";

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

  actions.append(copy, openMail);
  box.append(eyebrow, msg, pre, actions, status);
  host.append(box);
}

function setSending(sending) {
  const button = document.getElementById("demoSubmit");
  const status = document.getElementById("formStatus");
  if (button) {
    button.disabled = sending;
    const label = button.querySelector("span");
    if (label) label.textContent = sending ? "Sending..." : "Request a Demo";
  }
  if (status) {
    status.hidden = !sending;
    status.textContent = sending ? "Sending..." : "";
  }
}

function accepted(response, body) {
  if (!response.ok) return false;
  if (!body || typeof body !== "object") return true;
  if (body.success === false || body.success === "false") return false;
  return true;
}

const form = document.getElementById("demoForm");
if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const business = String(data.get("business") || "").trim();
    const email = String(data.get("email") || "").trim();
    const productInterest = String(data.get("productInterest") || "").trim();
    const message = String(data.get("message") || "").trim();
    const honey = String(data.get("_honey") || "").trim();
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

    if (honey) {
      showSuccess();
      return;
    }

    setSending(true);
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          name,
          business,
          email,
          productInterest,
          message,
          _subject: "RevenueLabs Demo Request",
          _template: "table",
          _captcha: "false",
          _honey: honey,
        }),
      });
      let body = null;
      try {
        body = await response.json();
      } catch {
        body = null;
      }
      if (accepted(response, body)) showSuccess();
      else showFallback(payload);
    } catch {
      showFallback(payload);
    } finally {
      setSending(false);
    }
  });
}
