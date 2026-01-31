let users = JSON.parse(localStorage.getItem('users')) || [];
let resumes = JSON.parse(localStorage.getItem('resumes')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let isLogin = true;
let activeEditId = null;
let selectedTemplateGlobal = 'basic';

function showSect(id) {
    ['authSection', 'dashboardSection', 'formSection', 'previewSection', 'templatePickerSection'].forEach(s => {
        const el = document.getElementById(s);
        if(el) el.classList.toggle('d-none', s !== id);
    });
}

function renderAuth() {
    const container = document.getElementById('authForm');
    document.getElementById('authTitle').innerText = isLogin ? "Login" : "Sign Up";
    container.innerHTML = `
        <input type="email" id="email" class="form-control mb-3" placeholder="Email">
        <input type="password" id="pass" class="form-control mb-3" placeholder="Password">
        <button class="btn btn-primary w-100 py-2 fw-bold" onclick="authAction()">${isLogin ? 'Login' : 'Create Account'}</button>
    `;
    document.getElementById('authToggleText').innerHTML = isLogin ? 
        `New user? <a href="javascript:void(0)" onclick="isLogin=false;renderAuth()">Sign Up</a>` : 
        `Have account? <a href="javascript:void(0)" onclick="isLogin=true;renderAuth()">Login</a>`;
}

function authAction() {
    const e = document.getElementById('email').value, p = document.getElementById('pass').value;
    if(!e || !p) return alert("Please fill fields");
    if(isLogin) {
        const u = users.find(x => x.email === e && x.pass === p);
        if(u) { currentUser = u; localStorage.setItem('currentUser', JSON.stringify(u)); showDashboard(); }
        else alert("Wrong credentials");
    } else {
        if(users.find(x => x.email === e)) return alert("User exists");
        users.push({email:e, pass:p}); localStorage.setItem('users', JSON.stringify(users));
        alert("Account created! Now login."); isLogin = true; renderAuth();
    }
}

function showDashboard() {
    showSect('dashboardSection');
    document.getElementById('navAction').innerHTML = `<button class="btn btn-outline-danger btn-sm" onclick="localStorage.removeItem('currentUser');location.reload()">Logout</button>`;
    renderList();
}

function showTemplatePicker() { showSect('templatePickerSection'); }

function selectTemplate(t) { 
    selectedTemplateGlobal = t; 
    activeEditId = null; 
    document.getElementById('resumeForm').reset(); 
    showSect('formSection'); 
}

document.getElementById('resumeForm').onsubmit = (e) => {
    e.preventDefault();
    const data = {
        id: activeEditId || Date.now(), owner: currentUser.email,
        name: document.getElementById('resName').value, contact: document.getElementById('resContact').value,
        summary: document.getElementById('resSummary').value, exp: document.getElementById('resExp').value,
        edu: document.getElementById('resEdu').value, skills: document.getElementById('resSkills').value,
        cert: document.getElementById('resCert').value, lang: document.getElementById('resLang').value,
        template: selectedTemplateGlobal
    };
    if(activeEditId) resumes[resumes.findIndex(r => r.id === activeEditId)] = data;
    else resumes.push(data);
    localStorage.setItem('resumes', JSON.stringify(resumes));
    showDashboard();
};

function renderList() {
    const myRes = resumes.filter(r => r.owner === currentUser.email);
    document.getElementById('resumeList').innerHTML = myRes.map(r => `
        <div class="col-md-4"><div class="card p-3 shadow-sm h-100 border-primary border-opacity-25">
            <h5 class="fw-bold mb-1">${r.name}</h5>
            <p class="small opacity-75">${r.contact.split('|')[0]}</p>
            <div class="d-grid gap-2">
                <button class="btn btn-sm btn-info text-white" onclick="viewResume(${r.id})">👁 View Resume</button>
                <div class="btn-group"><button class="btn btn-sm btn-outline-warning" onclick="editResume(${r.id})">Edit</button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteResume(${r.id})">Delete</button></div>
            </div>
        </div></div>
    `).join('') || `<div class="col-12 text-center py-5 opacity-50">No resumes yet.</div>`;
}

function viewResume(id) {
    const r = resumes.find(x => x.id === id);
    const area = document.getElementById('resumePrintArea');
    area.className = `resume-paper template-${r.template || 'basic'}`;
    area.innerHTML = `
        <div class="text-center mb-5 border-bottom pb-4">
            <h1 class="fw-bold m-0 text-uppercase">${r.name}</h1>
            <p class="mt-2 fw-bold">${r.contact}</p>
        </div>
        <div class="row g-3">
            <div class="col-12"><div class="resume-box"><div class="box-title">About Me</div><p class="small m-0">${r.summary}</p></div></div>
            <div class="col-md-6"><div class="resume-box"><div class="box-title">Work Experience</div><p class="small m-0" style="white-space:pre-line">${r.exp}</p></div></div>
            <div class="col-md-6"><div class="resume-box"><div class="box-title">Education</div><p class="small m-0" style="white-space:pre-line">${r.edu}</p></div></div>
            <div class="col-md-4"><div class="resume-box"><div class="box-title">Skills</div><p class="small m-0">${r.skills}</p></div></div>
            <div class="col-md-4"><div class="resume-box"><div class="box-title">Certifications</div><p class="small m-0">${r.cert}</p></div></div>
            <div class="col-md-4"><div class="resume-box"><div class="box-title">Languages</div><p class="small m-0">${r.lang}</p></div></div>
        </div>
    `;
    showSect('previewSection');
}

function editResume(id) {
    const r = resumes.find(x => x.id === id); activeEditId = id;
    selectedTemplateGlobal = r.template || 'basic';
    document.getElementById('resName').value = r.name;
    document.getElementById('resContact').value = r.contact;
    document.getElementById('resSummary').value = r.summary;
    document.getElementById('resExp').value = r.exp;
    document.getElementById('resEdu').value = r.edu;
    document.getElementById('resSkills').value = r.skills;
    document.getElementById('resCert').value = r.cert;
    document.getElementById('resLang').value = r.lang;
    showSect('formSection');
}

function deleteResume(id) { if(confirm("Delete this resume?")) { resumes = resumes.filter(x => x.id !== id); localStorage.setItem('resumes', JSON.stringify(resumes)); renderList(); } }

window.onload = () => { if(currentUser) showDashboard(); else renderAuth(); }