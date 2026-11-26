// Pre-loaded LPU Certificate Database
let certificates = [
    {
        id: "LPU-2026-101",
        name: "Rohan Verma",
        regNo: "12601145",
        course: "B.Tech Computer Science & Engineering",
        cgpa: "8.92",
        issueDate: "2026-07-15",
        status: "Valid",
        hideCgpa: false
    },
    {
        id: "LPU-2026-102",
        name: "Ananya Singh",
        regNo: "12602389",
        course: "MBA (Finance & Analytics)",
        cgpa: "9.15",
        issueDate: "2026-07-20",
        status: "Valid",
        hideCgpa: true
    }
];

let auditLogs = [
    "System initialized with 2 verified LPU records."
];

// Switch between Verify Tab and Issuer Tab
function showTab(tabId) {
    document.getElementById('verify-tab').classList.add('hidden');
    document.getElementById('issuer-tab').classList.add('hidden');
    document.getElementById(tabId).classList.remove('hidden');

    const buttons = document.querySelectorAll('.nav-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

// 1. Public Verification Logic
function verifyCertificate() {
    const inputId = document.getElementById('search-id').value.trim().toUpperCase();
    const resultBox = document.getElementById('result-box');
    resultBox.classList.remove('hidden', 'invalid');

    if (!inputId) {
        resultBox.classList.add('invalid');
        resultBox.innerHTML = "<strong>Error:</strong> Please enter a Certificate ID.";
        return;
    }

    const cert = certificates.find(c => c.id === inputId);
    addAuditLog(`Verification lookup performed for ID: ${inputId}`);

    if (!cert) {
        resultBox.classList.add('invalid');
        resultBox.innerHTML = `
            <h3>❌ Record Not Found</h3>
            <p>No certificate matching <strong>${inputId}</strong> exists in Lovely Professional University records.</p>
        `;
        return;
    }

    if (cert.status === "Revoked") {
        resultBox.classList.add('invalid');
        resultBox.innerHTML = `
            <h3>⚠️ Certificate Revoked</h3>
            <p>Certificate <strong>${cert.id}</strong> issued to <strong>${cert.name}</strong> has been revoked by LPU Administration.</p>
        `;
        return;
    }

    // Privacy Control Check
    const cgpaDisplay = cert.hideCgpa ? "<em>Hidden by Student Privacy Setting</em>" : cert.cgpa;

    resultBox.innerHTML = `
        <h3>✅ Authentic LPU Academic Record</h3>
        <div class="cert-details">
            <div><strong>Certificate ID:</strong> ${cert.id}</div>
            <div><strong>Status:</strong> <span class="status-valid">VERIFIED VALID</span></div>
            <div><strong>Student Name:</strong> ${cert.name}</div>
            <div><strong>Registration No:</strong> ${cert.regNo}</div>
            <div><strong>Program:</strong> ${cert.course}</div>
            <div><strong>CGPA:</strong> ${cgpaDisplay}</div>
            <div><strong>Issuing Authority:</strong> Lovely Professional University</div>
            <div><strong>Issue Date:</strong> ${cert.issueDate}</div>
        </div>
        <div class="qr-badge">
            [DIGITAL SIGNATURE HASH: LPU-${cert.regNo}-VERIFIED]
        </div>
    `;
}

// 2. Issuer Login Logic
document.getElementById('login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const staffId = document.getElementById('staff-id').value;
    const staffPass = document.getElementById('staff-pass').value;

    if (staffId === "admin@lpu.co.in" && staffPass === "lpu123") {
        document.getElementById('login-section').classList.add('hidden');
        document.getElementById('dashboard-section').classList.remove('hidden');
        addAuditLog(`Issuer logged in (${staffId})`);
        renderDashboard();
    } else {
        alert("Invalid LPU Staff Credentials!");
    }
});

function logoutIssuer() {
    document.getElementById('login-section').classList.remove('hidden');
    document.getElementById('dashboard-section').classList.add('hidden');
    addAuditLog("Issuer logged out.");
}

// 3. Create New Certificate Record
document.getElementById('create-cert-form').addEventListener('submit', function(e) {
    e.preventDefault();

    const newId = "LPU-2026-" + (101 + certificates.length);
    const newCert = {
        id: newId,
        name: document.getElementById('stu-name').value,
        regNo: document.getElementById('stu-reg').value,
        course: document.getElementById('stu-course').value,
        cgpa: document.getElementById('stu-cgpa').value,
        issueDate: new Date().toISOString().split('T')[0],
        status: "Valid",
        hideCgpa: document.getElementById('privacy-hide-cgpa').checked
    };

    certificates.push(newCert);
    addAuditLog(`Issued new certificate ${newId} to ${newCert.name}`);
    alert(`Certificate Published! Unique Verification ID: ${newId}`);
    
    this.reset();
    renderDashboard();
});

// 4. Toggle Valid / Revoked Status
function toggleStatus(index) {
    const cert = certificates[index];
    cert.status = cert.status === "Valid" ? "Revoked" : "Valid";
    addAuditLog(`Status changed to ${cert.status} for ${cert.id}`);
    renderDashboard();
}

// 5. Render Table & Audit Logs
function renderDashboard() {
    const tbody = document.getElementById('records-table-body');
    tbody.innerHTML = "";

    certificates.forEach((cert, index) => {
        const statusClass = cert.status === "Valid" ? "status-valid" : "status-revoked";
        tbody.innerHTML += `
            <tr>
                <td><strong>${cert.id}</strong></td>
                <td>${cert.name} (${cert.regNo})</td>
                <td>${cert.course}</td>
                <td class="${statusClass}">${cert.status}</td>
                <td>
                    <button class="toggle-btn" onclick="toggleStatus(${index})">
                        ${cert.status === "Valid" ? "Revoke" : "Restore"}
                    </button>
                </td>
            </tr>
        `;
    });

    const logList = document.getElementById('audit-log-list');
    logList.innerHTML = auditLogs.map(log => `<li>${log}</li>`).join("");
}

function addAuditLog(message) {
    const time = new Date().toLocaleTimeString();
    auditLogs.unshift(`[${time}] ${message}`);
    const logList = document.getElementById('audit-log-list');
    if (logList) {
        logList.innerHTML = auditLogs.map(log => `<li>${log}</li>`).join("");
    }
}