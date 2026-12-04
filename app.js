const KONFIG = {
  whatsapp: "6281234567890",
  telepon: "+6281234567890",
  teleponTampil: "0812-3456-7890",
  pesan: "Halo Mustiono Computer, saya mau tanya soal servis komputer."
};

const waUrl = "https://wa.me/" + KONFIG.whatsapp + "?text=" + encodeURIComponent(KONFIG.pesan);

document.querySelectorAll("[data-wa]").forEach((el) => {
  el.href = waUrl;
  el.target = "_blank";
  el.rel = "noopener";
});

document.querySelectorAll("[data-tel]").forEach((el) => {
  el.href = "tel:" + KONFIG.telepon;
  el.textContent = KONFIG.teleponTampil;
});

const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("nav");

toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Buka menu");
  });
});

document.getElementById("tahun").textContent = new Date().getFullYear();
