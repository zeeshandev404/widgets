(function () {
  class CaptionWidget {
    constructor(root) {
      this.root = root;
      this.widgetId = root.dataset.id;
      this.title = root.dataset.title || "Caption This";
      this.photo = root.dataset.photo;
      this.api = "https://script.google.com/macros/s/AKfycbwEFU2dvuPqnhxv71HpuuNbhJXMrAaME2Doa3vf6Wur14Sq4D2FI9deJ6WdO7ZuK_q3/exec";

      this.captions = [];
      this.activeTab = "top"; // or "new"

      this.render();
      this.fetchCaptions();
    }

    // -------------------- UI Rendering --------------------
    render() {
      this.root.innerHTML = `
        <div class="cw-container">
          <h2 class="cw-title">${this.title}</h2>
          <img src="${this.photo}" alt="caption target" class="cw-photo"/>
          
          <div class="cw-input-area">
            <textarea maxlength="140" class="cw-input" placeholder="Write a funny caption..."></textarea>
            <div class="cw-controls">
              <span class="cw-counter">0 / 140</span>
              <button class="cw-submit">Submit</button>
            </div>
          </div>

          <div class="cw-tabs">
            <button class="cw-tab cw-tab-top active">Top</button>
            <button class="cw-tab cw-tab-new">New</button>
          </div>
          <div class="cw-list"></div>
          <div class="cw-toast"></div>
        </div>
      `;

      this.bindEvents();
    }

    bindEvents() {
      const input = this.root.querySelector(".cw-input");
      const counter = this.root.querySelector(".cw-counter");
      const submitBtn = this.root.querySelector(".cw-submit");
      const tabTop = this.root.querySelector(".cw-tab-top");
      const tabNew = this.root.querySelector(".cw-tab-new");

      input.addEventListener("input", () => {
        counter.textContent = `${input.value.length} / 140`;
      });

      submitBtn.addEventListener("click", () => this.submitCaption(input, submitBtn));

      tabTop.addEventListener("click", () => {
        this.activeTab = "top";
        tabTop.classList.add("active");
        tabNew.classList.remove("active");
        this.renderCaptions();
      });

      tabNew.addEventListener("click", () => {
        this.activeTab = "new";
        tabNew.classList.add("active");
        tabTop.classList.remove("active");
        this.renderCaptions();
      });
    }

    // -------------------- API Calls --------------------
    async fetchCaptions() {
      try {
        const res = await fetch(`${this.api}?action=list&widget=${this.widgetId}`);
        const data = await res.json();
        this.captions = data.items || [];
        this.renderCaptions();
      } catch (err) {
        this.showToast("Network error");
      }
    }

    async submitCaption(input, btn) {
      const text = input.value.trim();
      if (!text) return;

      btn.textContent = "Submitting...";
      btn.disabled = true;

      try {
        const res = await fetch(this.api, {
          method: "POST",
          body: JSON.stringify({
            action: "submit",
            widget: this.widgetId,
            text,
            by: "anon"
          })
        });
        const data = await res.json();

        if (data.error) {
          this.showToast(data.error);
        } else {
          input.value = "";
          this.root.querySelector(".cw-counter").textContent = "0 / 140";
          this.showToast("Submitted!");
          this.captions.unshift(data);
          this.renderCaptions();
        }
      } catch {
        this.showToast("Network error");
      } finally {
        btn.textContent = "Submit";
        btn.disabled = false;
      }
    }

    async voteCaption(id) {
      const voter = localStorage.getItem(`cw-voted-${id}`);
      if (voter) {
        this.showToast("Already voted");
        return;
      }

      try {
        const res = await fetch(this.api, {
          method: "POST",
          body: JSON.stringify({
            action: "vote",
            widget: this.widgetId,
            id,
            voter: Date.now().toString()
          })
        });
        const data = await res.json();

        if (data.ok) {
          localStorage.setItem(`cw-voted-${id}`, "true");
          const caption = this.captions.find(c => c.id === id);
          if (caption) caption.votes = data.votes;
          this.renderCaptions();
        } else {
          this.showToast("Already voted");
        }
      } catch {
        this.showToast("Network error");
      }
    }

    // -------------------- Render Captions --------------------
    renderCaptions() {
      const list = this.root.querySelector(".cw-list");
      let captions = [...this.captions];

      if (this.activeTab === "top") {
        captions.sort((a, b) => b.votes - a.votes);
        captions = captions.slice(0, 5);
      } else {
        captions.sort((a, b) => b.ts - a.ts);
        captions = captions.slice(0, 10);
      }

      if (!captions.length) {
        list.innerHTML = `<p class="cw-empty">No captions yet.</p>`;
        return;
      }

      list.innerHTML = captions.map(c => `
        <div class="cw-item">
          <span class="cw-vote" data-id="${c.id}">▲</span>
          <span class="cw-text">${c.text}</span>
          <span class="cw-votes">${c.votes || 0}</span>
        </div>
      `).join("");

      list.querySelectorAll(".cw-vote").forEach(btn => {
        btn.addEventListener("click", () => this.voteCaption(btn.dataset.id));
      });
    }

    // -------------------- Toast --------------------
    showToast(msg) {
      const toast = this.root.querySelector(".cw-toast");
      toast.textContent = msg;
      toast.classList.add("show");
      setTimeout(() => toast.classList.remove("show"), 2000);
    }
  }

  // Initialize widget(s)
  document.querySelectorAll(".caption-widget").forEach(root => {
    new CaptionWidget(root);
  });

  // -------------------- Styles --------------------
  const style = document.createElement("style");
  style.textContent = `
    .cw-container { border:1px solid #ddd; padding:1rem; max-width:600px; margin:1rem auto; border-radius:8px; font-family:sans-serif; }
    .cw-title { font-size:1.2rem; margin-bottom:0.5rem; }
    .cw-photo { width:100%; border-radius:6px; margin-bottom:1rem; }
    .cw-input-area { margin-bottom:1rem; }
    .cw-input { width:100%; height:60px; padding:0.5rem; border:1px solid #ccc; border-radius:6px; resize:none; }
    .cw-controls { display:flex; justify-content:space-between; align-items:center; margin-top:0.25rem; }
    .cw-counter { font-size:0.8rem; color:#666; }
    .cw-submit { padding:0.5rem 1rem; background:#2563eb; color:white; border:none; border-radius:6px; cursor:pointer; }
    .cw-submit:disabled { opacity:0.6; cursor:not-allowed; }
    .cw-tabs { display:flex; margin-bottom:0.5rem; }
    .cw-tab { flex:1; padding:0.5rem; cursor:pointer; border:1px solid #ddd; text-align:center; }
    .cw-tab.active { background:#2563eb; color:white; }
    .cw-list { display:flex; flex-direction:column; gap:0.5rem; }
    .cw-item { display:flex; align-items:center; gap:0.5rem; padding:0.5rem; border:1px solid #eee; border-radius:6px; }
    .cw-vote { cursor:pointer; color:#2563eb; font-weight:bold; }
    .cw-votes { margin-left:auto; font-size:0.9rem; color:#555; }
    .cw-empty { text-align:center; color:#666; font-style:italic; }
    .cw-toast { position:fixed; bottom:1rem; left:50%; transform:translateX(-50%); background:#333; color:#fff; padding:0.5rem 1rem; border-radius:6px; opacity:0; transition:opacity 0.3s; }
    .cw-toast.show { opacity:1; }
    @media (max-width:400px) { .cw-container { padding:0.5rem; } }
  `;
  document.head.appendChild(style);
})();
