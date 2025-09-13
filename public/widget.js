/* widget.js — Caption This embeddable widget (vanilla JS)
   - Uses Shadow DOM to scope styles
   - No dependencies
   - Replace WEB_APP_URL with your Google Apps Script web app URL (deployed)
*/

(function(){
  const WEB_APP_URL = 'https://script.google.com/macros/s/YOUR_DEPLOYED_WEBAPP_ID/exec'; // <<-- REPLACE WITH YOUR WEB APP URL
  const MAX_INPUT = 140;

  // Helper: create element with classes
  function el(tag, opts={}) {
    const e = document.createElement(tag);
    if (opts.class) e.className = opts.class;
    if (opts.text) e.textContent = opts.text;
    if (opts.html) e.innerHTML = opts.html;
    if (opts.attrs) Object.entries(opts.attrs).forEach(([k,v])=>e.setAttribute(k,v));
    return e;
  }

  // Initialize every .caption-widget on document current script run
  function initWidgets(){
    const hosts = document.querySelectorAll('.caption-widget');
    hosts.forEach(host => {
      if (host.__cw_inited) return;
      host.__cw_inited = true;
      initOne(host);
    });
  }

  // Main
  function initOne(host){
    const widgetId = host.getAttribute('data-id') || 'post-1';
    const title = host.getAttribute('data-title') || 'Caption This';
    const photo = host.getAttribute('data-photo') || '';

    // Create shadow DOM
    const root = host.attachShadow({mode:'open'});

    // Styles (scoped)
    const style = el('style', {html: `
      :host { display:block; font-family: Inter,ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial; }
      .cw-card { background:white; border-radius:12px; box-shadow:0 6px 18px rgba(15,23,42,0.06); overflow:hidden; max-width:900px; }
      .cw-media { width:100%; height:auto; display:block; background:#f3f4f6; }
      .cw-body { padding:16px; }
      .cw-title { font-weight:700; font-size:16px; margin-bottom:10px; color:#0f172a; }
      .cw-input-row { display:flex; gap:8px; margin-bottom:12px; align-items:flex-end; }
      .cw-input { flex:1; min-height:48px; padding:8px 10px; border-radius:8px; border:1px solid #e6e9ef; resize:none; font-size:14px; }
      .cw-counter { font-size:12px; color:#64748b; margin-left:6px; }
      .cw-btn { background:#0f172a; color:white; padding:8px 12px; border-radius:8px; border:0; cursor:pointer; font-weight:600; }
      .cw-btn:disabled { opacity:0.5; cursor:default; }
      .cw-tabs { display:flex; gap:8px; margin-bottom:12px; }
      .cw-tab { padding:8px 10px; border-radius:8px; font-weight:600; cursor:pointer; border:1px solid transparent; }
      .cw-tab.active { background:#0f172a; color:white; }
      .cw-list { display:flex; flex-direction:column; gap:8px; }
      .cw-item { display:flex; justify-content:space-between; gap:12px; padding:10px; border-radius:8px; border:1px solid #eef2ff; background:#fff; align-items:flex-start; }
      .cw-item .text { flex:1; font-size:14px; color:#0f172a; }
      .cw-meta { font-size:12px; color:#64748b; margin-top:6px; }
      .cw-vote { display:flex; align-items:center; gap:6px; min-width:80px; justify-content:flex-end; }
      .cw-vote button { border:1px solid #e6e9ef; background:#fff; padding:6px 8px; border-radius:8px; cursor:pointer; }
      .cw-toast { position:fixed; z-index:99999; right:16px; bottom:16px; background:#0f172a; color:white; padding:10px 14px; border-radius:8px; box-shadow:0 6px 18px rgba(15,23,42,0.12); font-weight:600; }
      @media (max-width:420px) {
        .cw-body { padding:12px; }
        .cw-input-row { flex-direction:column; align-items:stretch; }
        .cw-btn { width:100%; }
      }
    `});

    // Root card
    const card = el('div', {class: 'cw-card'});
    const img = el('img', {class:'cw-media', attrs: {src: photo, alt: title}});
    const body = el('div', {class: 'cw-body'});
    const t = el('div', {class:'cw-title', text: title});

    // Input area
    const inputRow = el('div', {class: 'cw-input-row'});
    const textarea = el('textarea', {class:'cw-input', attrs: {maxlength: MAX_INPUT, placeholder: 'Write a funny caption (max 140 chars)...'}});
    textarea.setAttribute('rows', '2');
    const rightCol = el('div', {style:'display:flex;flex-direction:column;gap:8px;'});
    const counter = el('div', {class:'cw-counter', text: `0/${MAX_INPUT}`});
    const submitBtn = el('button', {class:'cw-btn', text:'Submit'});

    rightCol.appendChild(counter);
    rightCol.appendChild(submitBtn);
    inputRow.appendChild(textarea);
    inputRow.appendChild(rightCol);

    // Tabs
    const tabs = el('div', {class:'cw-tabs'});
    const tabTop = el('div', {class:'cw-tab active', text:'Top'});
    const tabNew = el('div', {class:'cw-tab', text:'New'});
    tabs.appendChild(tabTop);
    tabs.appendChild(tabNew);

    // List
    const listWrap = el('div', {class:'cw-list'});

    // Put together
    body.appendChild(t);
    body.appendChild(inputRow);
    body.appendChild(tabs);
    body.appendChild(listWrap);
    card.appendChild(img);
    card.appendChild(body);
    root.appendChild(style);
    root.appendChild(card);

    // Toast helper
    function showToast(msg, timeout=2000){
      const prev = root.querySelector('.cw-toast');
      if(prev) prev.remove();
      const toast = el('div', {class:'cw-toast', text: msg});
      root.appendChild(toast);
      setTimeout(()=> { toast.remove(); }, timeout);
    }

    // input events
    textarea.addEventListener('input', () => {
      counter.textContent = `${textarea.value.length}/${MAX_INPUT}`;
      if(textarea.value.length > MAX_INPUT) {
        textarea.value = textarea.value.slice(0, MAX_INPUT);
      }
    });

    // state
    let items = []; // loaded items
    let activeTab = 'top';

    // render list
    function renderList(){
      listWrap.innerHTML = '';
      const arr = activeTab === 'top'
        ? items.slice().sort((a,b)=> (b.votes - a.votes) || (new Date(b.ts) - new Date(a.ts))).slice(0,5)
        : items.slice().sort((a,b)=> new Date(b.ts) - new Date(a.ts)).slice(0,10);

      if(arr.length === 0){
        const empty = el('div', {class:'cw-item', html: '<div class="text">No captions yet — be the first!</div>'});
        listWrap.appendChild(empty);
        return;
      }

      arr.forEach(it => {
        const item = el('div', {class:'cw-item'});
        const left = el('div', {style:'flex:1'});
        const text = el('div', {class:'text', text: it.text});
        const meta = el('div', {class:'cw-meta', text: `by ${it.by || 'anonymous'} • ${new Date(it.ts).toLocaleString()}`});
        left.appendChild(text);
        left.appendChild(meta);

        const voteWrap = el('div', {class:'cw-vote'});
        const upBtn = el('button', {html: '▲'});
        const votes = el('div', {text: String(it.votes || 0)});
        voteWrap.appendChild(upBtn);
        voteWrap.appendChild(votes);
        item.appendChild(left);
        item.appendChild(voteWrap);

        // vote handler
        upBtn.addEventListener('click', async () => {
          const key = `cw_vote_${widgetId}_${it.id}`;
          if(localStorage.getItem(key)) {
            showToast('Already voted');
            return;
          }
          // optimistically update
          upBtn.disabled = true;
          votes.textContent = String((+votes.textContent)+1);
          // POST to server
          try {
            const res = await fetch(WEB_APP_URL, {
              method:'POST',
              body: JSON.stringify({ action: 'vote', widget: widgetId, id: it.id, voter: 'device' }),
            });
            const json = await res.json();
            if(json.ok){
              localStorage.setItem(key, '1');
              it.votes = json.votes;
              votes.textContent = String(it.votes);
              showToast('Voted!');
            } else {
              // server said no
              // revert optimistic
              votes.textContent = String(Math.max(0, (+votes.textContent)-1));
              showToast(json.error || 'Already voted');
            }
          } catch(e){
            // revert
            votes.textContent = String(Math.max(0, (+votes.textContent)-1));
            showToast('Network error');
          } finally {
            upBtn.disabled = false;
          }
        });

        listWrap.appendChild(item);
      });
    }

    // load items from server
    async function loadItems(){
      try {
        const url = `${WEB_APP_URL}?action=list&widget=${encodeURIComponent(widgetId)}`;
        const res = await fetch(url);
        const json = await res.json();
        if(json.items) {
          // ensure each item has id field
          items = json.items.map(it => {
            // the Apps Script returns id as row id or generated id — keep as-is
            return {
              id: String(it.id || it.rowId || (it.ts + '_' + Math.random().toString(36).slice(2))),
              widget: it.widget,
              text: it.text,
              votes: Number(it.votes) || 0,
              ts: it.ts || new Date().toISOString(),
              by: it.by || ''
            };
          });
        } else {
          items = [];
        }
      } catch(e){
        items = [];
      } finally {
        renderList();
      }
    }

    // handle tabs
    tabTop.addEventListener('click', () => {
      activeTab = 'top';
      tabTop.classList.add('active');
      tabNew.classList.remove('active');
      renderList();
    });
    tabNew.addEventListener('click', () => {
      activeTab = 'new';
      tabNew.classList.add('active');
      tabTop.classList.remove('active');
      renderList();
    });

    // submit handler
    submitBtn.addEventListener('click', async () => {
      const text = textarea.value.trim();
      if(!text) { showToast('Enter a caption'); return; }
      if(text.length > MAX_INPUT) { showToast('Too long'); return; }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';

      try {
        const res = await fetch(WEB_APP_URL, {
          method:'POST',
          body: JSON.stringify({ action: 'submit', widget: widgetId, text, by: 'visitor' })
        });
        const json = await res.json();
        if(json.error) {
          showToast(json.error === 'duplicate' ? 'Duplicate' : (json.error || 'Error'));
        } else if(json.id){
          // Add to items immediately at top of 'new' sort
          const newItem = {
            id: String(json.id),
            widget: widgetId,
            text,
            votes: Number(json.votes || 0),
            ts: json.ts || new Date().toISOString(),
            by: json.by || 'visitor'
          };
          items.unshift(newItem);
          activeTab = 'new';
          tabNew.classList.add('active');
          tabTop.classList.remove('active');
          textarea.value = '';
          counter.textContent = `0/${MAX_INPUT}`;
          renderList();
          showToast('Submitted!');
        } else {
          showToast('Network error');
        }
      } catch(e){
        showToast('Network error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit';
      }
    });

    // initial load
    loadItems();

    // expose refresh in-case site owner wants to call
    host.cw_refresh = loadItems;
  }

  // run on DOMContentLoaded and also immediate (in case script at bottom)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWidgets);
  } else {
    initWidgets();
  }

  // Also observe DOM for dynamically added elements
  const observer = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.addedNodes.length) initWidgets();
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

})();
