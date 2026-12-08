// Portfolio project details
$$("[data-project]").forEach(b => {
  b.onclick = () => {
    let [name, sub, desc, tags, repo] =
      b.dataset.project.split("|");

    $("#modalTitle").textContent = name;
    $("#modalSubtitle").textContent = sub;
    $("#modalDesc").textContent = desc;
    $("#modalTags").textContent = "Technologies: " + tags;

    const repoLink = $("#modalRepo");
    const repoNote = $("#repoNote");

    if (
      repo &&
      /^https:\/\/github\.com\/Raju1234raj\/[A-Za-z0-9._-]+$/.test(repo)
    ) {
      if (repoLink) {
        repoLink.href = repo;
        repoLink.hidden = false;
        repoLink.style.display = "inline-block";
      }

      if (repoNote) {
        repoNote.textContent = "Open the source repository on GitHub.";
        repoNote.hidden = false;
        repoNote.style.display = "block";
      }
    } else {
      if (repoLink) {
        repoLink.hidden = true;
        repoLink.style.display = "none";
        repoLink.removeAttribute("href");
      }

      if (repoNote) {
        repoNote.hidden = true;
        repoNote.style.display = "none";
        repoNote.textContent = "";
      }
    }

    $("#modal").classList.add("open");
  };
});
