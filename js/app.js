
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const views = {
  dashboard: $("#dashboard"),
  portfolio: $("#portfolio"),
  tasks: $("#tasks"),
  products: $("#products")
};

function go(name) {
  Object.entries(views).forEach(([k, v]) =>
    v.classList.toggle("active", k === name)
  );

  $$("[data-view]").forEach(b =>
    b.classList.toggle("active", b.dataset.view === name)
  );

  $("#nav").classList.remove("open");
  scrollTo({ top: 0, behavior: "smooth" });
}

$$("[data-view]").forEach(b =>
  b.addEventListener("click", () => go(b.dataset.view))
);

$("#menu").onclick = () => $("#nav").classList.toggle("open");

function toast(t) {
  let x = $("#toast");
  x.textContent = t;
  x.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => x.classList.remove("show"), 2200);
}

function read(k, d) {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
}

// Resume
function downloadResume() {
  let text = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Rajendrasingh Rajpurohit Resume</title>
<style>
body {
  font: 14px Arial;
  line-height: 1.5;
  max-width: 800px;
  margin: 35px auto;
  color: #193040;
}
h1 { color: #087d91; }
h2 {
  border-bottom: 2px solid #18bfc9;
  padding-bottom: 5px;
}
h3 { margin-bottom: 2px; }
</style>
</head>
<body>
<h1>Rajendrasingh Rajpurohit</h1>
<b>Aspiring Full Stack Developer</b>
<p>TY B.Sc. Computer Science · Keraleeya Samajam Model College</p>
<p>Email: rajendrarajpurohit976@gmail.com | GitHub: github.com/Raju1234raj</p>
<p>LinkedIn: linkedin.com/in/rajendrasingh-rajpurohit-31192b44b/</p>

<h2>Profile</h2>
<p>Computer Science student interested in programming, web development, software engineering and building practical applications. Career goal: become a skilled Full Stack Developer.</p>

<h2>Education</h2>
<p>TY B.Sc. Computer Science — Keraleeya Samajam Model College (Current)</p>
<p>HSC — Pragati College (2024)</p>
<p>SSC — Chandresh Lodha Memorial School (2022)</p>

<h2>Skills</h2>
<p>HTML, CSS, JavaScript, Python, Java, C, C++, C#, Django, FastAPI, MySQL, MongoDB, SQLite, Generative AI, Groq API, Streamlit, Tkinter, problem solving.</p>

<h2>Projects</h2>
<p>Mentora AI — AI learning platform; CareerGuide AI — career guidance; MindEase AI — student wellness; Campus Bot — student portal and assistant; Classkart — books and stationery e-commerce; Cyber Range — cybersecurity learning web project.</p>

<h2>Internships</h2>
<p>Artificial Intelligence Internship — Edunet Foundation, AICTE, IBM SkillsBuild (11 May–21 June 2026).</p>
<p>Generative AI & Agentic Systems Engineering — Lenovo LEAP NextGen Scholar Program (June–July 2026).</p>

<p><small>Review and update this resume before using it for formal applications.</small></p>
</body>
</html>`;

  let u = URL.createObjectURL(
    new Blob([text], { type: "text/html" })
  );

  let a = document.createElement("a");
  a.href = u;
  a.download = "Rajendrasingh_Rajpurohit_Resume.html";
  a.click();

  URL.revokeObjectURL(u);
  toast("Resume generated — open it and print to PDF");
}

$("#resume").onclick = () =>
  window.open("resume.html", "_blank", "noopener");

$("#resume2").onclick = () =>
  window.open("resume.html", "_blank", "noopener");

// Portfolio project details — GitHub links remain available here.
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

    const validRepo = repo &&
      /^https:\/\/github\.com\/Raju1234raj\/[A-Za-z0-9._-]+$/.test(repo);

    if (repoLink) {
      repoLink.hidden = !validRepo;
      repoLink.style.display = validRepo ? "inline-block" : "none";

      if (validRepo) {
        repoLink.href = repo;
      } else {
        repoLink.removeAttribute("href");
      }
    }

    if (repoNote) {
      repoNote.hidden = !validRepo;
      repoNote.style.display = validRepo ? "block" : "none";

      repoNote.textContent = validRepo
        ? "Open the source repository on GitHub."
        : "";
    }

    $("#modal").classList.add("open");
  };
});

$("#closeModal").onclick = () =>
  $("#modal").classList.remove("open");

$("#modal").onclick = e => {
  if (e.target.id === "modal") {
    e.currentTarget.classList.remove("open");
  }
};

// Task manager
let tasks = read("devspace_tasks", []);

if (!Array.isArray(tasks)) tasks = [];

tasks = tasks
  .filter(t => t && typeof t.name === "string")
  .map(t => ({
    id: Number(t.id) || Date.now() + Math.random(),
    name: t.name.trim().slice(0, 100),
    priority: ["Low", "Medium", "High"].includes(t.priority)
      ? t.priority
      : "Medium",
    due: typeof t.due === "string" ? t.due : "",
    done: Boolean(t.done)
  }));

function renderTasks() {
  let q = $("#taskSearch").value.toLowerCase();
  let f = $("#taskFilter").value;
  let done = tasks.filter(t => t.done).length;

  $("#total").textContent = tasks.length;
  $("#done").textContent = done;
  $("#pending").textContent = tasks.length - done;
  $("#rate").textContent =
    (tasks.length ? Math.round(done / tasks.length * 100) : 0) + "%";

  $("#dashDone").textContent = done;

  $("#progress").style.width =
    (tasks.length ? done / tasks.length * 100 : 0) + "%";

  let list = $("#taskList");
  list.innerHTML = "";

  let filtered = tasks.filter(t =>
    t.name.toLowerCase().includes(q) &&
    (
      f === "all" ||
      (f === "active" && !t.done) ||
      (f === "completed" && t.done)
    )
  );

  if (!filtered.length) {
    list.textContent = tasks.length
      ? "No matching tasks."
      : "No tasks yet — add your first task.";

    list.className = "muted";
    return;
  }

  filtered.forEach(t => {
    let row = document.createElement("div");
    row.className = "taskitem" + (t.done ? " done" : "");

    let c = document.createElement("input");
    c.type = "checkbox";
    c.checked = t.done;

    c.onchange = () => {
      t.done = c.checked;
      saveTasks();
      renderTasks();
    };

    let name = document.createElement("span");
    name.className = "taskname";
    name.textContent = t.name;

    let meta = document.createElement("small");
    meta.className = "taskmeta";
    meta.textContent =
      t.priority + " priority" + (t.due ? " · Due " + t.due : "");

    name.append(meta);

    let edit = document.createElement("button");
    edit.textContent = "Edit";

    edit.onclick = () => {
      let v = prompt("Edit task", t.name);

      if (v !== null) {
        const clean = v.trim();

        if (clean.length < 3 || clean.length > 100) {
          toast("Task name must be 3–100 characters");
          return;
        }

        if (
          tasks.some(x =>
            x.id !== t.id &&
            x.name.toLowerCase() === clean.toLowerCase() &&
            !x.done
          )
        ) {
          toast("An active task with that name already exists");
          return;
        }

        t.name = clean;

        if (saveTasks()) renderTasks();
      }
    };

    let del = document.createElement("button");
    del.textContent = "Delete";

    del.onclick = () => {
      if (confirm("Delete this task?")) {
        tasks = tasks.filter(x => x.id !== t.id);
        saveTasks();
        renderTasks();
      }
    };

    row.append(c, name, edit, del);
    list.append(row);
  });
}

function saveTasks() {
  try {
    localStorage.setItem("devspace_tasks", JSON.stringify(tasks));
    return true;
  } catch (err) {
    toast("Could not save: browser storage may be full or disabled.");
    return false;
  }
}

$("#due").min = new Date().toISOString().slice(0, 10);

$("#taskForm").onsubmit = e => {
  e.preventDefault();

  const field = $("#taskTitle");
  const name = field.value.trim();
  const due = $("#due").value;

  field.setCustomValidity("");

  if (name.length < 3) {
    field.setCustomValidity("Enter at least 3 characters.");
    field.reportValidity();
    return;
  }

  if (
    tasks.some(t =>
      t.name.toLowerCase() === name.toLowerCase() && !t.done
    )
  ) {
    field.setCustomValidity(
      "An active task with that name already exists."
    );
    field.reportValidity();
    return;
  }

  if (due && due < new Date().toISOString().slice(0, 10)) {
    toast("Due date cannot be in the past");
    $("#due").focus();
    return;
  }

  tasks.unshift({
    id: Date.now(),
    name,
    priority: $("#priority").value,
    due,
    done: false
  });

  if (!saveTasks()) {
    tasks.shift();
    return;
  }

  renderTasks();
  e.target.reset();
  toast("Task added successfully");
};

$("#taskSearch").oninput = renderTasks;
$("#taskFilter").onchange = renderTasks;

$("#clearDone").onclick = () => {
  tasks = tasks.filter(t => !t.done);
  saveTasks();
  renderTasks();
  toast("Completed tasks cleared");
};

renderTasks();

// Product catalogue
const products = [
  ["Wireless Headphones", "electronics", 1499, 4.5, "🎧"],
  ["Smart Watch", "electronics", 2499, 4.8, "⌚"],
  ["Bluetooth Speaker", "electronics", 999, 4.2, "🔊"],
  ["Casual T-Shirt", "fashion", 499, 4.1, "👕"],
  ["Sports Shoes", "fashion", 1999, 4.6, "👟"],
  ["Everyday Backpack", "accessories", 799, 4.3, "🎒"],
  ["Sunglasses", "accessories", 399, 4, "🕶️"],
  ["Power Bank", "electronics", 899, 4.4, "🔋"],
  ["Notebook Set", "stationery", 249, 4.7, "📓"],
  ["Desk Organizer", "stationery", 349, 4.2, "🗂️"],
  ["Wireless Mouse", "electronics", 699, 4.3, "🖱️"],
  ["Water Bottle", "accessories", 299, 4.1, "🥤"]
].map((p, i) => ({
  id: i + 1,
  name: p[0],
  cat: p[1],
  price: p[2],
  rating: p[3],
  icon: p[4]
}));

let wish = read("devspace_wish", []);
let cart = read("devspace_cart", []);
let wishOnly = false;
let drawerType = "wish";

function saveShop() {
  localStorage.setItem("devspace_wish", JSON.stringify(wish));
  localStorage.setItem("devspace_cart", JSON.stringify(cart));
}

function counts() {
  $("#wishCount").textContent = wish.length;
  $("#cartCount").textContent =
    cart.reduce((a, b) => a + b.qty, 0);

  $("#dashWish").textContent = wish.length;
  $("#productCount").textContent = products.length;
}

function renderProducts() {
  let q = $("#search").value.toLowerCase();
  let cat = $("#category").value;
  let max = +$("#maxPrice").value;
  let sort = $("#sort").value;

  let arr = products.filter(p =>
    p.name.toLowerCase().includes(q) &&
    (cat === "all" || p.cat === cat) &&
    p.price <= max &&
    (!wishOnly || wish.includes(p.id))
  );

  if (sort === "low") arr.sort((a, b) => a.price - b.price);
  if (sort === "high") arr.sort((a, b) => b.price - a.price);
  if (sort === "rating") arr.sort((a, b) => b.rating - a.rating);

  $("#priceLabel").textContent = "₹" + max;
  $("#resultLabel").textContent = `Showing ${arr.length} products`;

  let grid = $("#productGrid");
  grid.innerHTML = "";

  if (!arr.length) {
    grid.textContent = "No products found. Adjust your filters.";
    return;
  }

  arr.forEach(p => {
    let card = document.createElement("article");
    card.className = "panel product";

    let art = document.createElement("div");
    art.className = "emoji";
    art.textContent = p.icon;

    let heart = document.createElement("button");
    heart.className = "heart";
    heart.textContent = wish.includes(p.id) ? "♥" : "♡";

    heart.onclick = () => {
      wish = wish.includes(p.id)
        ? wish.filter(x => x !== p.id)
        : [...wish, p.id];

      saveShop();
      renderProducts();
      counts();
      toast("Wishlist updated");
    };

    let catEl = document.createElement("small");
    catEl.textContent = p.cat.toUpperCase();

    let title = document.createElement("h3");
    title.textContent = p.name;

    let rating = document.createElement("small");
    rating.textContent = "★ " + p.rating + "/5";

    let price = document.createElement("div");
    price.className = "price";
    price.textContent = "₹" + p.price.toLocaleString("en-IN");

    let actions = document.createElement("div");
    actions.className = "actions";

    // Product details: no GitHub repository link or message.
    let info = document.createElement("button");
    info.textContent = "Details";

    info.onclick = () => {
      $("#modalTitle").textContent = p.name;

      $("#modalSubtitle").textContent =
        p.cat[0].toUpperCase() +
        p.cat.slice(1) +
        " · ₹" +
        p.price.toLocaleString("en-IN");

      $("#modalDesc").textContent =
        "Sample catalogue item for demonstrating product discovery. " +
        "Customer rating: " + p.rating +
        "/5. This is a demo listing; availability, shipping and payment " +
        "are not connected to a live store.";

      $("#modalTags").textContent =
        "Demo product · Wishlist and cart supported";

      // Hide and clear repository elements for product details.
      const repoLink = $("#modalRepo");
      const repoNote = $("#repoNote");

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

      $("#modal").classList.add("open");
    };

    let add = document.createElement("button");
    add.className = "add";
    add.textContent = "Add to cart";

    add.onclick = () => {
      let item = cart.find(x => x.id === p.id);

      if (item) {
        if (item.qty >= 99) {
          toast("Maximum quantity is 99");
          return;
        }

        item.qty++;
      } else {
        cart.push({ id: p.id, qty: 1 });
      }

      saveShop();
      counts();
      toast("Added to cart");
    };

    actions.append(info, add);
    card.append(art, heart, catEl, title, rating, price, actions);
    grid.append(card);
  });

  counts();
}

["search", "category", "maxPrice", "sort"].forEach(id =>
  $("#" + id).addEventListener(
    id === "search" ? "input" : "change",
    renderProducts
  )
);

$("#reset").onclick = () => {
  $("#search").value = "";
  $("#category").value = "all";
  $("#maxPrice").value = 5000;
  $("#sort").value = "featured";

  wishOnly = false;

  $("#allTab").classList.add("active");
  $("#wishTab").classList.remove("active");

  renderProducts();
};

$("#allTab").onclick = () => {
  wishOnly = false;
  $("#allTab").classList.add("active");
  $("#wishTab").classList.remove("active");
  renderProducts();
};

$("#wishTab").onclick = () => {
  wishOnly = true;
  $("#wishTab").classList.add("active");
  $("#allTab").classList.remove("active");
  renderProducts();
};

// Wishlist and cart drawer
function openDrawer(type) {
  drawerType = type;

  $("#drawerTitle").textContent =
    type === "cart" ? "Your cart" : "Your wishlist";

  renderDrawer();
  $("#drawer").classList.add("open");
}

function renderDrawer() {
  let el = $("#drawerItems");
  el.innerHTML = "";

  if (drawerType === "wish") {
    let arr = products.filter(p => wish.includes(p.id));

    if (!arr.length) {
      el.textContent = "Your wishlist is empty.";
    }

    arr.forEach(p => {
      let row = document.createElement("div");
      row.className = "draweritem";
      row.innerHTML = `<b>${p.icon}</b><span>${p.name} · ₹${p.price}</span>`;

      let rm = document.createElement("button");
      rm.textContent = "Remove";

      rm.onclick = () => {
        wish = wish.filter(x => x !== p.id);
        saveShop();
        renderDrawer();
        renderProducts();
        counts();
      };

      row.append(rm);
      el.append(row);
    });
  } else {
    let total = 0;

    if (!cart.length) {
      el.textContent = "Your cart is empty.";
    }

    cart.forEach(it => {
      let p = products.find(x => x.id === it.id);
      if (!p) return;

      total += p.price * it.qty;

      let row = document.createElement("div");
      row.className = "draweritem";

      let info = document.createElement("span");
      info.textContent =
        `${p.name} · ₹${p.price} × ${it.qty}`;

      let minus = document.createElement("button");
      minus.textContent = "−";

      minus.onclick = () => {
        it.qty--;

        if (it.qty < 1) {
          cart = cart.filter(x => x.id !== it.id);
        }

        saveShop();
        renderDrawer();
        counts();
      };

      let plus = document.createElement("button");
      plus.textContent = "+";

      plus.onclick = () => {
        if (it.qty >= 99) {
          toast("Maximum quantity is 99");
          return;
        }

        it.qty++;
        saveShop();
        renderDrawer();
        counts();
      };

      row.append(info, minus, plus);
      el.append(row);
    });

    let sum = document.createElement("p");

    sum.innerHTML =
      `<b>Subtotal: ₹${total.toLocaleString("en-IN")}</b>` +
      `<br><small>Demo cart only — no real payment is processed.</small>`;

    el.append(sum);

    if (cart.length) {
      let clear = document.createElement("button");
      clear.className = "ghost";
      clear.textContent = "Clear cart";

      clear.onclick = () => {
        if (confirm("Remove all items from your cart?")) {
          cart = [];
          saveShop();
          renderDrawer();
          counts();
        }
      };

      el.append(clear);
    }
  }
}

$("#openWish").onclick = () => openDrawer("wish");
$("#openCart").onclick = () => openDrawer("cart");

$("#closeDrawer").onclick = () =>
  $("#drawer").classList.remove("open");

$("#drawer").onclick = e => {
  if (e.target.id === "drawer") {
    e.currentTarget.classList.remove("open");
  }
};

renderProducts();
counts();

// Accessibility: close modal and drawer using Escape.
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    $("#modal").classList.remove("open");
    $("#drawer").classList.remove("open");
  }
});

// Defensive storage handling.
function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    toast(
      "Browser storage unavailable or full. Your latest change may not persist."
    );
    return false;
  }
}

const originalSaveShop = saveShop;

saveShop = function () {
  safeWrite("devspace_wish", wish);
  safeWrite("devspace_cart", cart);
};
