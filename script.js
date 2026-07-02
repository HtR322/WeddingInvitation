const rsvpForm = document.querySelector("#rsvpForm");
const rsvpStatus = document.querySelector("#rsvpStatus");

const revealItems = document.querySelectorAll(
  ".section h2, .section .lead, .detail-card, .timeline-item, .avoid-color, .info-card, .address-card, .rsvp-form, .form-field"
);

if (revealItems.length) {
  revealItems.forEach((item, index) => {
    item.classList.add("reveal");
    item.style.transitionDelay = `${Math.min(index % 6, 5) * 70}ms`;
  });

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      {
        rootMargin: "0px 0px -60px",
        threshold: 0.14,
      }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }
}

const googleFormUrl =
  "https://docs.google.com/forms/d/e/1FAIpQLSexuN9PotGvrZ3PYNu-afjFwn5-LqFmFfBpSVWwzWTc52XKWw/formResponse";

const googleEntries = {
  name: "entry.419534871",
  attendance: "entry.777072135",
  guests: "entry.1136423020",
  transfer: "entry.1284808048",
  food: "entry.935269433",
  comment: "entry.330001805",
};

if (rsvpForm) {
  rsvpForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitButton = rsvpForm.querySelector('button[type="submit"]');
    const formData = new FormData(rsvpForm);
    const drinks = formData.getAll("drinks");

    const extraComment = [
      `Регистрация в 12:00: ${formData.get("ceremony") || "не указано"}`,
      `Напитки: ${drinks.length ? drinks.join(", ") : "не указано"}`,
      `Комментарий: ${formData.get("comment") || "не указано"}`,
    ].join("\n");

    const googleData = new FormData();
    googleData.set(googleEntries.name, formData.get("name") || "");
    googleData.set(googleEntries.attendance, formData.get("attendance") || "");
    googleData.set(googleEntries.guests, formData.get("guests") || "");
    googleData.set(googleEntries.transfer, formData.get("transfer") || "");
    googleData.set(googleEntries.food, formData.get("food") || "");
    googleData.set(googleEntries.comment, extraComment);

    submitButton.disabled = true;
    rsvpStatus.textContent = "Отправляем ответы...";

    try {
      await fetch(googleFormUrl, {
        method: "POST",
        mode: "no-cors",
        body: googleData,
      });

      rsvpForm.reset();
      rsvpStatus.textContent = "Спасибо! Ответы отправлены.";
    } catch (error) {
      rsvpStatus.textContent =
        "Не получилось отправить автоматически. Пожалуйста, заполните Google-форму по ссылке ниже.";
    } finally {
      submitButton.disabled = false;
    }
  });
}
