
const RATES = {
  assignment_per_word: 0.5,
  ppt_per_slide: 300,
  report_per_word: 0.9,
  web_base_page: 2000,
  ecommerce_extra: 30000,
  payment_gateway: 5000,
  mobile_base: 80000,
  mobile_feature_estimate: 10000,
  branding_logo: 5000,
  seo_month: 25000
};

// ---------- DOM ----------
const servicesContainer = document.getElementById('servicesContainer');
const projectType = document.getElementById('projectType');
const addCustomBtn = document.getElementById('addCustomBtn');
const addRequestOnlyBtn = document.getElementById('addRequestOnlyBtn');
const totalPriceDisplay = document.getElementById('totalPriceDisplay');
const generateBtn = document.getElementById('generateBtn');
const quoteModal = new bootstrap.Modal(document.getElementById('quoteModal'));
const quoteBody = document.getElementById('quoteBody');
const printBtn = document.getElementById('printBtn');
const resetBtn = document.getElementById('resetBtn');
const devQueueList = document.getElementById('devQueueList');
const exportQueueBtn = document.getElementById('exportQueueBtn');
const copyQueueBtn = document.getElementById('copyQueueBtn');
const requestsCount = document.getElementById('requestsCount');
const clearRequestsBtn = document.getElementById('clearRequestsBtn');

let devQueue = []; // array of request-only items

// ---------- Initialize ----------
function init(){
  renderServices();
  bindEvents();
  recalcTotal();
}
function bindEvents(){
  projectType.addEventListener('change', renderServices);
  addCustomBtn.addEventListener('click', addCustomItem);
  addRequestOnlyBtn.addEventListener('click', ()=> addCustomItem(true));
  // This is the updated line to call the new function
  generateBtn.addEventListener('click', generateAndSendQuote);
  printBtn.addEventListener('click', ()=> window.print());
  resetBtn.addEventListener('click', ()=> {
    document.getElementById('clientName').value='';
    renderServices();
    recalcTotal();
    clearDevQueue();
  });
  exportQueueBtn.addEventListener('click', exportQueue);
  copyQueueBtn.addEventListener('click', copyQueue);
  clearRequestsBtn.addEventListener('click', clearDevQueue);
}
// ... fetchQuoteDetails function is here ...

const urlParams = new URLSearchParams(window.location.search);
const quoteId = urlParams.get('id');
if (quoteId) {
    document.getElementById('editQuoteBtn').href = `edit-quote.html?id=${quoteId}`;
}

function escapeHtml(s){ /* ... a function is here ... */ }
window.onload = fetchQuoteDetails;
// ---------- Render service blocks based on project type ----------
function renderServices(){
  servicesContainer.innerHTML = '';
  if(projectType.value === 'campus'){
    servicesContainer.appendChild(createAssignmentBlock());
    servicesContainer.appendChild(createPPTBlock());
    servicesContainer.appendChild(createReportBlock());
    servicesContainer.appendChild(createWebBlock(true)); // campus web (with nested options)
  } else {
    servicesContainer.appendChild(createBusinessWebBlock());
    servicesContainer.appendChild(createBusinessMobileBlock());
    servicesContainer.appendChild(createDigitalMarketingBlock());
    servicesContainer.appendChild(createBrandingBlock());
    servicesContainer.appendChild(createITServicesBlock());
  }
  devQueue = []; updateDevQueueUI();
}

// ---------- Helpers ----------
function createServiceCard(title){
  const card = document.createElement('div');
  card.className = 'service-card';
  const h = document.createElement('h6'); h.textContent = title;
  card.appendChild(h);
  return card;
}

function createAssignmentBlock(){
  const card = createServiceCard('Assignment Writing');
  card.innerHTML += `
    <div class="row g-2 mt-2">
      <div class="col-md-5"><input class="form-control form-control-sm title-input" placeholder="Module name (e.g., Programming)"></div>
      <div class="col-md-3">
        <select class="form-select form-select-sm type-select">
          <option value="word">Word Document</option>
          <option value="packet">Cisco Packet Tracer</option>
        </select>
      </div>
      <div class="col-md-2"><input type="number" min="0" class="form-control form-control-sm wordcount-input" placeholder="Word count"></div>
      <div class="col-md-2 text-end">
        <div class="price-label"> <span class="price-value">LKR 0</span></div>
      </div>
      <div class="col-12 small-muted mt-2">You can paste text below to auto-count words.</div>

      <div class="col-12 mt-2">
        <textarea class="form-control form-control-sm paste-text" rows="3" placeholder="Paste full text here to auto-count words (optional)"></textarea>
        <div class="small-muted mt-1">Words: <span class="word-count">0</span></div>
      </div>

      <div class="col-md-6 mt-2"><label class="small-muted">Manual price override (LKR)</label><input class="form-control form-control-sm manual-price" type="number" min="0" placeholder="leave blank to auto"></div>

      <div class="col-md-2 mt-2">
        <div class="form-check">
          <input class="form-check-input request-only" type="checkbox" />
          <label class="form-check-label small-muted">Request Only</label>
        </div>
      </div>

      <div class="col-md-4 text-end mt-2">
        <button class="btn btn-sm btn-danger remove-btn">Remove</button>
      </div>
    </div>
  `;
  attachCalculationListeners(card, ()=> {
    const type = card.querySelector('.type-select').value;
    let wc = Number(card.querySelector('.wordcount-input').value) || 0;
    const pasted = card.querySelector('.paste-text').value || '';
    const pastedWords = countWords(pasted);
    if(pastedWords > 0) wc = pastedWords;
    if(type === 'word'){
      return Math.round(wc * RATES.assignment_per_word);
    } else {
      return 3500; // packet tracer fixed
    }
  });
  // remove handler
  card.querySelector('.remove-btn').addEventListener('click', ()=> { card.remove(); recalcTotal(); });
  return card;
}

function createPPTBlock(){
  const card = createServiceCard('PPT Presentation');
  card.innerHTML += `
    <div class="row g-2 mt-2">
      <div class="col-md-5"><input class="form-control form-control-sm title-input" placeholder="Module name"></div>
      <div class="col-md-3"><input type="number" min="0" class="form-control form-control-sm slides-input" placeholder="Slide count"></div>
      <div class="col-md-2 text-end">
        <div class="price-label"> <span class="price-value">LKR 0</span></div>
      </div>

      <div class="col-md-6 mt-2"><label class="small-muted">Manual price override (LKR)</label><input class="form-control form-control-sm manual-price" type="number" min="0" placeholder="leave blank to auto"></div>

      <div class="col-md-2 mt-2">
        <div class="form-check">
          <input class="form-check-input request-only" type="checkbox" />
          <label class="form-check-label small-muted">Request Only</label>
        </div>
      </div>

      <div class="col-md-4 text-end mt-2">
        <button class="btn btn-sm btn-danger remove-btn">Remove</button>
      </div>
    </div>
  `;
  attachCalculationListeners(card, ()=> {
    const slides = Number(card.querySelector('.slides-input').value) || 0;
    return Math.round(slides * RATES.ppt_per_slide);
  });
  card.querySelector('.remove-btn').addEventListener('click', ()=> { card.remove(); recalcTotal(); });
  return card;
}

function createReportBlock(){
  const card = createServiceCard('Report Writing');
  card.innerHTML += `
    <div class="row g-2 mt-2">
      <div class="col-md-6"><input class="form-control form-control-sm title-input" placeholder="Module name / Topic"></div>
      <div class="col-md-3"><input type="number" min="0" class="form-control form-control-sm report-words" placeholder="Word count (manual)"></div>
      <div class="col-md-3 text-end">
        <div class="price-label"> <span class="price-value">LKR 0</span></div>
      </div>

      <div class="col-12 small-muted mt-2">Or paste full text below — system will auto-count words and use that for price.</div>
      <div class="col-12 mt-2">
        <textarea class="form-control form-control-sm paste-text" rows="4" placeholder="Paste full text here (optional)"></textarea>
        <div class="small-muted mt-1">Words: <span class="word-count">0</span></div>
      </div>

      <div class="col-md-6 mt-2"><label class="small-muted">Manual price override (LKR)</label><input class="form-control form-control-sm manual-price" type="number" min="0" placeholder="leave blank to auto"></div>

      <div class="col-md-2 mt-2">
        <div class="form-check">
          <input class="form-check-input request-only" type="checkbox" />
          <label class="form-check-label small-muted">Request Only</label>
        </div>
      </div>

      <div class="col-md-4 text-end mt-2">
        <button class="btn btn-sm btn-danger remove-btn">Remove</button>
      </div>
    </div>
  `;
  attachCalculationListeners(card, ()=> {
    let wc = Number(card.querySelector('.report-words').value) || 0;
    const pasted = card.querySelector('.paste-text').value || '';
    const pastedWords = countWords(pasted);
    if(pastedWords > 0) wc = pastedWords;
    return Math.round(wc * RATES.report_per_word);
  });
  card.querySelector('.remove-btn').addEventListener('click', ()=> { card.remove(); recalcTotal(); });
  return card;
}

function createWebBlock(isCampus=false){
  const card = createServiceCard(isCampus ? 'Web Development (Campus)' : 'Web Development');
  card.innerHTML += `
    <div class="row g-2 mt-2">
      <div class="col-md-4">
        <input class="form-control form-control-sm pages-input" type="number" min="0" placeholder="Pages (e.g., 5)">
      </div>
      <div class="col-md-4">
        <div class="form-check form-check-inline">
          <input class="form-check-input feature-payment" type="checkbox" />
          <label class="form-check-label small-muted">Payment Gateway</label>
        </div>
        <div class="form-check form-check-inline">
          <input class="form-check-input feature-hosting" type="checkbox" />
          <label class="form-check-label small-muted">Hosting</label>
        </div>
      </div>
      <div class="col-md-2 text-end">
        <div class="price-label"> <span class="price-value">LKR 0</span></div>
      </div>

      <div class="col-12 small-muted mt-2">Extra: include Report / PPT creation for this web project?</div>
      <div class="col-md-3 mt-2">
        <div class="form-check">
          <input class="form-check-input include-report" type="checkbox" />
          <label class="form-check-label small-muted">Include Report</label>
        </div>
      </div>
      <div class="col-md-3 mt-2">
        <div class="form-check">
          <input class="form-check-input include-ppt" type="checkbox" />
          <label class="form-check-label small-muted">Include PPT</label>
        </div>
      </div>

      <div class="col-12 mt-3 nested-area"></div>

      <div class="col-md-6 mt-2"><label class="small-muted">Manual price override (LKR)</label><input class="form-control form-control-sm manual-price" type="number" min="0" placeholder="leave blank to auto"></div>

      <div class="col-md-2 mt-2">
        <div class="form-check">
          <input class="form-check-input request-only" type="checkbox" />
          <label class="form-check-label small-muted">Request Only</label>
        </div>
      </div>

      <div class="col-md-4 text-end mt-2">
        <button class="btn btn-sm btn-danger remove-btn">Remove</button>
      </div>
    </div>
  `;

  // manage nested inputs for report/ppt when checked
  function toggleNested(){
    const nest = card.querySelector('.nested-area');
    nest.innerHTML = '';
    if(card.querySelector('.include-report').checked){
      nest.innerHTML += `
        <div class="mb-2">
          <label class="small-muted">Report word count (manual) / paste text:</label>
          <input type="number" class="form-control form-control-sm nested-report-words" placeholder="Word count (manual)">
          <textarea class="form-control form-control-sm nested-report-text mt-2" rows="3" placeholder="Paste report text (optional)"></textarea>
          <div class="small-muted mt-1">Words: <span class="nested-report-wordcount">0</span></div>
        </div>
      `;
    }
    if(card.querySelector('.include-ppt').checked){
      nest.innerHTML += `
        <div class="mb-2">
          <label class="small-muted">PPT slides:</label>
          <input type="number" class="form-control form-control-sm nested-ppt-slides" placeholder="Slides">
        </div>
      `;
    }
    // bind nested update events
    nest.querySelectorAll('input, textarea').forEach(el => el.addEventListener('input', ()=> update()));
    recalcTotal();
  }

  attachCalculationListeners(card, ()=> {
    const pages = Number(card.querySelector('.pages-input').value) || 0;
    let price = pages * RATES.web_base_page;
    if(card.querySelector('.feature-payment').checked) price += RATES.payment_gateway;
    if(card.querySelector('.feature-hosting').checked) price += 5000;

    // nested extras
    if(card.querySelector('.include-report')?.checked){
      let wc = Number(card.querySelector('.nested-report-words')?.value || 0);
      const pasted = card.querySelector('.nested-report-text')?.value || '';
      const pastedWords = countWords(pasted);
      if(pastedWords > 0) wc = pastedWords;
      price += Math.round(wc * RATES.report_per_word);
    }
    if(card.querySelector('.include-ppt')?.checked){
      const slides = Number(card.querySelector('.nested-ppt-slides')?.value) || 0;
      price += Math.round(slides * RATES.ppt_per_slide);
    }
    return Math.round(price);
  });

  // bind nested toggles
  card.querySelector('.include-report').addEventListener('change', toggleNested);
  card.querySelector('.include-ppt').addEventListener('change', toggleNested);

  card.querySelector('.remove-btn').addEventListener('click', ()=> { card.remove(); recalcTotal(); });
  return card;
}

function createBusinessWebBlock(){
  const card = createServiceCard('Business Web Development');
  card.innerHTML += `
    <div class="row g-2 mt-2">
      <div class="col-md-4">
        <select class="form-select form-select-sm biz-type">
          <option value="company">Company Website</option>
          <option value="ecom">E-commerce Website</option>
          <option value="portfolio">Portfolio / Blog</option>
        </select>
      </div>
      <div class="col-md-3"><input class="form-control form-control-sm pages-input" type="number" min="0" placeholder="Pages"></div>
      <div class="col-md-3">
        <div class="form-check">
          <input class="form-check-input feature-payment" type="checkbox" />
          <label class="form-check-label small-muted">Payment Gateway</label>
        </div>
        <div class="form-check">
          <input class="form-check-input feature-admin" type="checkbox" />
          <label class="form-check-label small-muted">Admin Panel</label>
        </div>
      </div>
      <div class="col-md-2 text-end"><div class="price-label"> <span class="price-value">LKR 0</span></div></div>

      <div class="col-md-6 mt-2"><label class="small-muted">Manual price override (LKR)</label><input class="form-control form-control-sm manual-price" type="number" min="0" placeholder="leave blank to auto"></div>

      <div class="col-md-2 mt-2">
        <div class="form-check">
          <input class="form-check-input request-only" type="checkbox" />
          <label class="form-check-label small-muted">Request Only</label>
        </div>
      </div>

      <div class="col-md-4 text-end mt-2">
        <button class="btn btn-sm btn-danger remove-btn">Remove</button>
      </div>
    </div>
  `;
  attachCalculationListeners(card, ()=> {
    const type = card.querySelector('.biz-type').value;
    const pages = Number(card.querySelector('.pages-input').value) || 0;
    let price = pages * RATES.web_base_page;
    if(type === 'ecom') price += RATES.ecommerce_extra;
    if(card.querySelector('.feature-payment').checked) price += RATES.payment_gateway;
    if(card.querySelector('.feature-admin').checked) price += 8000;
    return Math.round(price);
  });
  card.querySelector('.remove-btn').addEventListener('click', ()=> { card.remove(); recalcTotal(); });
  return card;
}

function createBusinessMobileBlock(){
  const card = createServiceCard('Mobile App Development');
  card.innerHTML += `
    <div class="row g-2 mt-2">
      <div class="col-md-4">
        <select class="form-select form-select-sm platform">
          <option value="android">Android</option>
          <option value="ios">iOS</option>
          <option value="both">Both</option>
        </select>
      </div>
      <div class="col-md-4">
        <div class="form-check form-check-inline">
          <input class="form-check-input feat-login" type="checkbox" />
          <label class="form-check-label small-muted">Login</label>
        </div>
        <div class="form-check form-check-inline">
          <input class="form-check-input feat-pay" type="checkbox" />
          <label class="form-check-label small-muted">Payment</label>
        </div>
      </div>
      <div class="col-md-2 text-end"><div class="price-label"> <span class="price-value">LKR 0</span></div></div>

      <div class="col-md-6 mt-2"><label class="small-muted">Manual price override (LKR)</label><input class="form-control form-control-sm manual-price" type="number" min="0" placeholder="leave blank to auto"></div>

      <div class="col-md-2 mt-2">
        <div class="form-check">
          <input class="form-check-input request-only" type="checkbox" />
          <label class="form-check-label small-muted">Request Only</label>
        </div>
      </div>

      <div class="col-md-4 text-end mt-2">
        <button class="btn btn-sm btn-danger remove-btn">Remove</button>
      </div>
    </div>
  `;
  attachCalculationListeners(card, ()=> {
    const plat = card.querySelector('.platform').value;
    let price = RATES.mobile_base;
    if(plat === 'both') price *= 1.6;
    if(card.querySelector('.feat-login').checked) price += RATES.mobile_feature_estimate;
    if(card.querySelector('.feat-pay').checked) price += RATES.payment_gateway;
    return Math.round(price);
  });
  card.querySelector('.remove-btn').addEventListener('click', ()=> { card.remove(); recalcTotal(); });
  return card;
}

function createDigitalMarketingBlock(){
  const card = createServiceCard('Digital Marketing (Social / SEO)');
  card.innerHTML += `
    <div class="row g-2 mt-2">
      <div class="col-md-4">
        <select class="form-select form-select-sm duration">
          <option value="1">1 month</option>
          <option value="3" selected>3 months</option>
          <option value="6">6 months</option>
        </select>
      </div>
      <div class="col-md-4">
        <div class="form-check form-check-inline">
          <input class="form-check-input do-seo" type="checkbox" checked/>
          <label class="form-check-label small-muted">SEO</label>
        </div>
        <div class="form-check form-check-inline">
          <input class="form-check-input do-ads" type="checkbox"/>
          <label class="form-check-label small-muted">Ads (setup)</label>
        </div>
      </div>
      <div class="col-md-2 text-end"><div class="price-label"> <span class="price-value">LKR 0</span></div></div>

      <div class="col-md-6 mt-2"><label class="small-muted">Manual price override (LKR)</label><input class="form-control form-control-sm manual-price" type="number" min="0" placeholder="leave blank to auto"></div>

      <div class="col-md-2 mt-2">
        <div class="form-check">
          <input class="form-check-input request-only" type="checkbox" />
          <label class="form-check-label small-muted">Request Only</label>
        </div>
      </div>

      <div class="col-md-4 text-end mt-2">
        <button class="btn btn-sm btn-danger remove-btn">Remove</button>
      </div>
    </div>
  `;
  attachCalculationListeners(card, ()=> {
    const months = Number(card.querySelector('.duration').value) || 1;
    let price = months * RATES.seo_month;
    if(card.querySelector('.do-ads').checked) price += 15000;
    return Math.round(price);
  });
  card.querySelector('.remove-btn').addEventListener('click', ()=> { card.remove(); recalcTotal(); });
  return card;
}

function createBrandingBlock(){
  const card = createServiceCard('Branding & Graphic Design');
  card.innerHTML += `
    <div class="row g-2 mt-2">
      <div class="col-md-6">
        <div class="form-check">
          <input class="form-check-input do-logo" type="checkbox" checked/>
          <label class="form-check-label small-muted">Logo</label>
        </div>
        <div class="form-check">
          <input class="form-check-input do-kit" type="checkbox"/>
          <label class="form-check-label small-muted">Full branding kit</label>
        </div>
      </div>
      <div class="col-md-2 text-end"><div class="price-label"> <span class="price-value">LKR 0</span></div></div>

      <div class="col-md-6 mt-2"><label class="small-muted">Manual price override (LKR)</label><input class="form-control form-control-sm manual-price" type="number" min="0" placeholder="leave blank to auto"></div>

      <div class="col-md-2 mt-2">
        <div class="form-check">
          <input class="form-check-input request-only" type="checkbox" />
          <label class="form-check-label small-muted">Request Only</label>
        </div>
      </div>

      <div class="col-md-4 text-end mt-2">
        <button class="btn btn-sm btn-danger remove-btn">Remove</button>
      </div>
    </div>
  `;
  attachCalculationListeners(card, ()=> {
    let price = 0;
    if(card.querySelector('.do-logo').checked) price += RATES.branding_logo;
    if(card.querySelector('.do-kit').checked) price += 20000;
    return Math.round(price);
  });
  card.querySelector('.remove-btn').addEventListener('click', ()=> { card.remove(); recalcTotal(); });
  return card;
}

function createITServicesBlock(){
  const card = createServiceCard('IT Services (Hosting, Email)');
  card.innerHTML += `
    <div class="row g-2 mt-2">
      <div class="col-md-6">
        <div class="form-check">
          <input class="form-check-input host" type="checkbox" checked/>
          <label class="form-check-label small-muted">Hosting + Domain</label>
        </div>
        <div class="form-check">
          <input class="form-check-input email" type="checkbox"/>
          <label class="form-check-label small-muted">Business Email</label>
        </div>
      </div>
      <div class="col-md-2 text-end"><div class="price-label"> <span class="price-value">LKR 0</span></div></div>

      <div class="col-md-6 mt-2"><label class="small-muted">Manual price override (LKR)</label><input class="form-control form-control-sm manual-price" type="number" min="0" placeholder="leave blank to auto"></div>

      <div class="col-md-2 mt-2">
        <div class="form-check">
          <input class="form-check-input request-only" type="checkbox" />
          <label class="form-check-label small-muted">Request Only</label>
        </div>
      </div>

      <div class="col-md-4 text-end mt-2">
        <button class="btn btn-sm btn-danger remove-btn">Remove</button>
      </div>
    </div>
  `;
  attachCalculationListeners(card, ()=> {
    let price = 0;
    if(card.querySelector('.host').checked) price += 15000;
    if(card.querySelector('.email').checked) price += 8000;
    return Math.round(price);
  });
  card.querySelector('.remove-btn').addEventListener('click', ()=> { card.remove(); recalcTotal(); });
  return card;
}

// ---------- Custom item (can be request-only) ----------
function addCustomItem(requestOnly=false){
  const card = createServiceCard(requestOnly ? 'Custom Request Item' : 'Custom Item');
  card.innerHTML += `
    <div class="row g-2">
      <div class="col-md-6"><input class="form-control form-control-sm title-input" placeholder="Item name (e.g., Extra testing)"></div>
      <div class="col-md-3"><input class="form-control form-control-sm custom-price-input" type="number" min="0" placeholder="Price LKR"></div>
      <div class="col-md-3 text-end">
        <div class="form-check form-check-inline me-2">
          <input class="form-check-input request-only" type="checkbox" ${requestOnly ? 'checked' : ''}/>
          <label class="form-check-label small-muted">Request Only</label>
        </div>
        <button class="btn btn-sm btn-danger remove-btn">Remove</button>
      </div>
    </div>
  `;
  // remove handler
  card.querySelector('.remove-btn').addEventListener('click', ()=> {
    card.remove();
    recalcTotal();
  });
  // recalc when price or request changes
  card.querySelector('.custom-price-input').addEventListener('input', recalcTotal);
  card.querySelector('.request-only').addEventListener('change', ()=> {
    updateDevQueueFromCard(card);
    recalcTotal();
  });
  servicesContainer.appendChild(card);
  recalcTotal();
}

// ---------- attach calc listeners utility ----------
function attachCalculationListeners(card, calcFn){
  const inputs = card.querySelectorAll('input, select, textarea');
  const priceValueSpan = card.querySelector('.price-value');
  function update(){
    // is request-only?
    const req = card.querySelector('.request-only')?.checked;
    const manualRaw = card.querySelector('.manual-price')?.value;
    const manual = Number(manualRaw || 0);
    let price = manual > 0 ? manual : (calcFn ? calcFn() : 0);
    if(isNaN(price)) price = 0;

    // If request-only then mark price display accordingly and push to queue
    if(req){
      priceValueSpan.textContent = 'REQUEST';
      card.dataset.price = 0;
      card.dataset.request = "1";
      updateDevQueueFromCard(card);
    } else {
      priceValueSpan.textContent = 'LKR ' + price.toLocaleString();
      card.dataset.price = price;
      delete card.dataset.request;
      removeFromDevQueue(card);
    }

    // If nested report text exists, update its visible word count (if any)
    const paste = card.querySelector('.paste-text');
    if(paste){
      const wc = countWords(paste.value || '');
      const wcSpan = card.querySelector('.word-count');
      if(wcSpan) wcSpan.textContent = wc;
    }
    // nested report in web block
    const nestedReportText = card.querySelector('.nested-report-text');
    if(nestedReportText){
      const wc = countWords(nestedReportText.value || '');
      const wcSpan = card.querySelector('.nested-report-wordcount');
      if(wcSpan) wcSpan.textContent = wc;
    }

    recalcTotal();
  }
  inputs.forEach(i=> i.addEventListener('input', update));
  card.querySelectorAll('input[type=checkbox], select').forEach(i=> i.addEventListener('change', update));
  // initial calc
  update();
}

// ---------- total calculation ----------
function recalcTotal(){
  const cards = document.querySelectorAll('.service-card');
  let total = 0;
  let requests = 0;
  cards.forEach(card => {
    const p = Number(card.dataset.price || 0);
    total += isNaN(p) ? 0 : p;
    if(card.dataset.request === "1") requests++;
  });
  totalPriceDisplay.textContent = 'LKR ' + total.toLocaleString();
  requestsCount.textContent = requests;
}

// ---------- Developer Queue handling ----------
function updateDevQueueFromCard(card){
  const isReq = card.querySelector('.request-only')?.checked;
  const titleElem = card.querySelector('.title-input');
  const title = titleElem ? (titleElem.value || card.querySelector('h6').innerText) : card.querySelector('h6').innerText;
  const id = getCardId(card);
  if(isReq){
    // add/update
    const existing = devQueue.find(x=> x.id === id);
    const details = buildCardSummary(card);
    if(existing){
      Object.assign(existing, details);
    } else {
      devQueue.push(Object.assign({id}, details));
    }
  } else {
    removeFromDevQueue(card);
  }
  updateDevQueueUI();
}
function removeFromDevQueue(card){
  const id = getCardId(card);
  const idx = devQueue.findIndex(x=> x.id === id);
  if(idx >= 0) devQueue.splice(idx,1);
  updateDevQueueUI();
}
function getCardId(card){
  // ensure each card has a stable id
  if(!card._qid) card._qid = 'c' + Math.random().toString(36).slice(2,9);
  return card._qid;
}
function buildCardSummary(card){
  const title = (card.querySelector('.title-input')?.value) || (card.querySelector('h6')?.innerText) || 'Item';
  // collect useful fields
  const txt = card.querySelector('.paste-text')?.value || '';
  const pages = card.querySelector('.pages-input')?.value || '';
  const slides = card.querySelector('.slides-input')?.value || card.querySelector('.nested-ppt-slides')?.value || '';
  return {
    title,
    type: card.querySelector('h6')?.innerText || 'Service',
    pages,
    slides,
    text_snippet: txt ? txt.slice(0,200) : ''
  };
}
function updateDevQueueUI(){
  if(devQueue.length === 0){
    devQueueList.innerHTML = '— no requests —';
    return;
  }
  devQueueList.innerHTML = '';
  devQueue.forEach(item => {
    const div = document.createElement('div');
    div.innerHTML = `<strong>${escapeHtml(item.title)}</strong> <span class="small-muted">(${escapeHtml(item.type)})</span><div class="small-muted">pages:${escapeHtml(item.pages||'—')} slides:${escapeHtml(item.slides||'—')}</div>`;
    devQueueList.appendChild(div);
  });
}
function exportQueue(){
  const data = JSON.stringify(devQueue, null, 2);
  const blob = new Blob([data], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'developer_queue.json';
  a.click();
  URL.revokeObjectURL(url);
}
function copyQueue(){
  navigator.clipboard.writeText(JSON.stringify(devQueue, null, 2)).then(()=> {
    alert('Developer queue JSON copied to clipboard');
  }, ()=> alert('Copy failed'));
}
function clearDevQueue(){
  devQueue = [];
  // uncheck all request-only checkboxes
  document.querySelectorAll('.service-card .request-only').forEach(cb => { cb.checked = false; });
  // remove dataset.request flags
  document.querySelectorAll('.service-card').forEach(c => delete c.dataset.request);
  updateDevQueueUI();
  recalcTotal();
}

// ---------- Generate Quote and Send to Backend ----------
// This function REPLACES the old openQuoteModal function
async function generateAndSendQuote() {
  const client = document.getElementById('clientName').value || '—';
  const type = projectType.value === 'campus' ? 'Campus / Academic' : 'Business';
  const cards = document.querySelectorAll('.service-card');
  
  let pricedItems = [];
  let requestItems = [];
  let total = 0;

  cards.forEach(card => {
    const title = (card.querySelector('.title-input')?.value) || card.querySelector('h6')?.innerText || 'Item';
    const price = Number(card.dataset.price || 0);

    if (card.dataset.request === "1") {
      requestItems.push({ title: title });
    } else if (price >= 0) { // Include items with price 0 as well
      pricedItems.push({ title: title, price: price });
      if(card.dataset.request !== "1") total += price;
    }
  });
  
  // The complete quote data object to be sent
  const quoteData = {
      clientName: client,
      projectType: type,
      pricedItems: pricedItems,
      requestItems: requestItems,
      totalPrice: total,
      createdAt: new Date().toISOString()
  };

  console.log('Sending data to backend:', quoteData);

  try {
    // Send the data to the backend server using fetch()
    const response = await fetch('http://localhost:3000/save-quote', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(quoteData),
    });

    if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
    }

    const result = await response.json();
    alert('Quote sent to server successfully!');
    console.log('Server response:', result);
    
    // You can still open the modal for a preview if you want
    openQuoteModal(); 

  } catch (error) {
    alert('Error: Could not send quote to server. Is the server running?');
    console.error('Fetch error:', error);
  }
}

// This is the original modal function, now used for preview only
function openQuoteModal(){
  const client = document.getElementById('clientName').value || '—';
  const type = projectType.value === 'campus' ? 'Campus / Academic' : 'Business';
  const cards = document.querySelectorAll('.service-card');
  let html = `<div><strong>Client:</strong> ${escapeHtml(client)}<br><strong>Project Type:</strong> ${type}</div><hr/>`;

  // Paid items table
  html += '<h6>Priced Items</h6>';
  html += '<table class="table"><thead><tr><th>Item</th><th class="text-end">Price (LKR)</th></tr></thead><tbody>';
  let total = 0;
  cards.forEach(card => {
    if(card.dataset.request === "1") return;
    const title = (card.querySelector('.title-input')?.value) || card.querySelector('h6')?.innerText || 'Item';
    const price = Number(card.dataset.price || 0);
    if(price > 0){
      html += `<tr><td>${escapeHtml(title)}</td><td class="text-end">${price.toLocaleString()}</td></tr>`;
      total += price;
    }
  });
  html += `</tbody><tfoot><tr><th>Total</th><th class="text-end">${total.toLocaleString()}</th></tr></tfoot></table>`;

  // Request items table
  const reqItems = [];
  cards.forEach(card => { if(card.dataset.request === "1") reqItems.push(card); });
  if(reqItems.length){
    html += '<h6 class="mt-3">Request-Only Items (sent to Developer Queue)</h6>';
    html += '<table class="table"><thead><tr><th>Item</th><th>Details</th></tr></thead><tbody>';
    reqItems.forEach(card => {
      const title = (card.querySelector('.title-input')?.value) || card.querySelector('h6')?.innerText || 'Item';
      const details = buildCardSummary(card);
      html += `<tr><td>${escapeHtml(title)}</td><td class="small-muted">type: ${escapeHtml(details.type)} pages:${escapeHtml(details.pages||'—')} slides:${escapeHtml(details.slides||'—')}</td></tr>`;
    });
    html += '</tbody></table>';
  }

  quoteBody.innerHTML = html;
  quoteModal.show();
}

// ---------- small util ----------
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function countWords(text){
  if(!text) return 0;
  // split on whitespace, remove empty tokens
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  return tokens.length;
}

init();