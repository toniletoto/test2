document.addEventListener("DOMContentLoaded", () => {
    document.body.classList.add("loaded");

    const STORAGE_KEY = "tjm_datardv_json_v1";
    const JSON_FILENAME = "datardv.json";

    const navLinks = document.querySelectorAll(".nav-link[data-section-target]");
    const sections = {
        accueil: document.getElementById("section-accueil"),
        contacter: document.getElementById("section-contacter")
    };
    const goContactBtn = document.querySelector("[data-go-contact]");

    const rdvForm = document.getElementById("rdvForm");
    const formFeedback = document.getElementById("formFeedback");
    const downloadJsonBtn = document.getElementById("downloadJsonBtn");

    function revealVisibleSectionElements() {
        const activeSection = document.querySelector(".page-section.active");
        if (!activeSection) return;

        requestAnimationFrame(() => {
            activeSection.querySelectorAll("[data-reveal]").forEach((el) => {
                el.classList.add("is-visible");
            });
        });
    }

    function setActiveSection(targetName) {
        const validTarget = sections[targetName] ? targetName : "accueil";

        Object.entries(sections).forEach(([name, sectionEl]) => {
            if (!sectionEl) return;
            sectionEl.classList.toggle("active", name === validTarget);
        });

        navLinks.forEach((link) => {
            const isMatch = link.dataset.sectionTarget === validTarget;
            link.classList.toggle("active", isMatch);
            if (isMatch) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });

        revealVisibleSectionElements();
    }

    navLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();
            const target = link.dataset.sectionTarget;
            setActiveSection(target);
            history.replaceState(null, "", `#${target}`);
        });
    });

    if (goContactBtn) {
        goContactBtn.addEventListener("click", () => {
            setActiveSection("contacter");
            history.replaceState(null, "", "#contacter");
        });
    }

    const initialHash = window.location.hash.replace("#", "");
    setActiveSection(initialHash === "contacter" ? "contacter" : "accueil");

    function loadRdvs() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function saveRdvs(list) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }

    function exportDatardvJson(list) {
        const jsonString = JSON.stringify(list, null, 2);
        const blob = new Blob([jsonString], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = JSON_FILENAME;
        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function setFeedback(message, type) {
        formFeedback.textContent = message;
        formFeedback.className = "form-feedback";
        if (type) {
            formFeedback.classList.add(type);
        }
    }

    let rdvs = loadRdvs();

    if (rdvForm) {
        rdvForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const formData = new FormData(rdvForm);
            const nom = String(formData.get("nom") || "").trim();
            const prenom = String(formData.get("prenom") || "").trim();
            const pseudoDiscord = String(formData.get("pseudoDiscord") || "").trim();
            const telephone = String(formData.get("telephone") || "").trim();
            const service = String(formData.get("service") || "").trim();
            const dateRdv = String(formData.get("dateRdv") || "").trim();
            const motif = String(formData.get("motif") || "").trim();

            if (!nom || !prenom || !pseudoDiscord || !service || !dateRdv || !motif) {
                setFeedback("Veuillez renseigner tous les champs obligatoires.", "error");
                return;
            }

            const newRdv = {
                id: `RDV-${Date.now()}`,
                createdAt: new Date().toISOString(),
                nom,
                prenom,
                pseudoDiscord,
                telephone,
                service,
                dateRdv,
                motif
            };

            rdvs = [...rdvs, newRdv];
            saveRdvs(rdvs);
            exportDatardvJson(rdvs);

            rdvForm.reset();
            setFeedback("Demande enregistrée et fichier datardv.json sauvegardé.", "success");
        });
    }

    if (downloadJsonBtn) {
        downloadJsonBtn.addEventListener("click", () => {
            exportDatardvJson(rdvs);
            setFeedback("Fichier datardv.json généré.", "success");
        });
    }
});