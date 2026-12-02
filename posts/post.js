const EMAIL_ADDRESS = ["michaeloconcepcion2005", "gmail.com"].join("@");

document.querySelectorAll("[data-email-action]").forEach((el) => {
  el.addEventListener("click", () => {
    window.location.href = "mailto:" + EMAIL_ADDRESS;
  });
});
