let users = JSON.parse(localStorage.getItem("nammaUsers")) || [];
let jobs = JSON.parse(localStorage.getItem("nammaJobs")) || [];
let applications = JSON.parse(localStorage.getItem("nammaApplications")) || [];

let currentUser = JSON.parse(localStorage.getItem("nammaCurrentUser")) || null;
let selectedJobId = null;

function saveData() {
    localStorage.setItem("nammaUsers", JSON.stringify(users));
    localStorage.setItem("nammaJobs", JSON.stringify(jobs));
    localStorage.setItem("nammaApplications", JSON.stringify(applications));
}

function showPage(pageId) {

    if (pageId === "postJob" && (!currentUser || currentUser.role !== "employer")) {
        showNotification("Please login as an employer to post a job.");
        showPage("login");
        return;
    }

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const page = document.getElementById(pageId);

    if (page) {
        page.classList.add("active");
    }

    if (pageId === "jobs") {
        displayJobs();
    }

    if (pageId === "dashboard") {
        displayDashboard();
    }

    window.scrollTo(0, 0);
}

function updateHeader() {

    const authButtons = document.getElementById("authButtons");
    const userArea = document.getElementById("userArea");

    if (currentUser) {

        authButtons.style.display = "none";
        userArea.style.display = "flex";

        document.getElementById("welcomeUser").textContent =
            "Hi, " + currentUser.name;

    } else {

        authButtons.style.display = "flex";
        userArea.style.display = "none";

    }
}

function showNotification(message) {

    const notification = document.getElementById("notification");

    notification.textContent = message;
    notification.style.display = "block";

    setTimeout(() => {
        notification.style.display = "none";
    }, 3000);
}

// ROLE SELECTION

function selectRole(role) {

    document.getElementById("registerRole").value = role;

    document.getElementById("seekerRole").classList.toggle(
        "selected", role === "seeker"
    );

    document.getElementById("employerRole").classList.toggle(
        "selected", role === "employer"
    );

    document.getElementById("educationGroup").style.display =
        role === "seeker" ? "flex" : "none";

    document.getElementById("skillsGroup").style.display =
        role === "seeker" ? "flex" : "none";
}

// REGISTRATION

document.getElementById("registerForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const name = document.getElementById("regName").value.trim();
    const phone = document.getElementById("regPhone").value.trim();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    const password = document.getElementById("regPassword").value;
    const location = document.getElementById("regLocation").value.trim();
    const role = document.getElementById("registerRole").value;

    if (users.some(user => user.email === email)) {
        showNotification("Email already registered!");
        return;
    }

    const newUser = {
        id: Date.now().toString(),
        name,
        phone,
        email,
        password,
        location,
        role,
        education: document.getElementById("regEducation").value,
        skills: document.getElementById("regSkills").value.trim(),
        date: new Date().toLocaleDateString()
    };

    users.push(newUser);

    currentUser = newUser;

    localStorage.setItem("nammaCurrentUser", JSON.stringify(currentUser));

    saveData();
    updateHeader();

    this.reset();

    showNotification("Registration successful!");

    showPage("dashboard");

});

// LOGIN

document.getElementById("loginForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const user = users.find(user =>
        user.email === email && user.password === password
    );

    if (!user) {
        showNotification("Invalid email or password!");
        return;
    }

    currentUser = user;

    localStorage.setItem("nammaCurrentUser", JSON.stringify(currentUser));

    updateHeader();

    this.reset();

    showNotification("Login successful!");

    showPage("dashboard");

});

// LOGOUT

function logout() {

    currentUser = null;

    localStorage.removeItem("nammaCurrentUser");

    updateHeader();

    showNotification("Logged out successfully!");

    showPage("home");

}

// POST JOB

document.getElementById("jobForm").addEventListener("submit", function(e) {

    e.preventDefault();

    if (!currentUser || currentUser.role !== "employer") {
        showNotification("Employer login required!");
        return;
    }

    const newJob = {

        id: Date.now().toString(),

        employerId: currentUser.id,

        employerName: currentUser.name,

        title: document.getElementById("jobTitle").value.trim(),

        company: document.getElementById("companyName").value.trim(),

        category: document.getElementById("jobCategory").value,

        location: document.getElementById("jobLocation").value.trim(),

        salary: document.getElementById("jobSalary").value,

        hours: document.getElementById("jobHours").value.trim(),

        vacancies: document.getElementById("jobVacancies").value,

        experience: document.getElementById("jobExperience").value,

        education: document.getElementById("jobEducation").value,

        skills: document.getElementById("jobSkills").value.trim(),

        description: document.getElementById("jobDescription").value.trim(),

        date: new Date().toLocaleDateString()

    };

    jobs.unshift(newJob);

    saveData();

    this.reset();

    showNotification("Job published successfully!");

    showPage("dashboard");

});

// DISPLAY JOBS

function displayJobs() {

    const list = document.getElementById("jobList");

    const search = document.getElementById("searchInput").value.toLowerCase();

    const location = document.getElementById("locationInput").value.toLowerCase();

    const category = document.getElementById("categoryFilter").value;

    const filteredJobs = jobs.filter(job => {

        const matchSearch =
            job.title.toLowerCase().includes(search) ||
            job.company.toLowerCase().includes(search) ||
            job.skills.toLowerCase().includes(search);

        const matchLocation =
            job.location.toLowerCase().includes(location);

        const matchCategory =
            category === "" || job.category === category;

        return matchSearch && matchLocation && matchCategory;

    });

    document.getElementById("jobCount").textContent =
        filteredJobs.length + " Jobs Found";

    list.innerHTML = "";

    if (filteredJobs.length === 0) {

        list.innerHTML = `
            <div class="dashboard-item">
                <h3>No jobs found</h3>
                <p>Try changing your search or category.</p>
            </div>
        `;

        return;
    }

    filteredJobs.forEach(job => {

        const card = document.createElement("div");

        card.className = "job-card";

        card.innerHTML = `
            <div class="job-card-top">
                <span class="job-category">${escapeHTML(job.category)}</span>
                <span>💼</span>
            </div>

            <h3>${escapeHTML(job.title)}</h3>

            <p class="job-company">${escapeHTML(job.company)}</p>

            <div class="job-info">

                <div>
                    📍 Location
                    <strong>${escapeHTML(job.location)}</strong>
                </div>

                <div>
                    💰 Monthly Salary
                    <strong>₹${escapeHTML(job.salary)}</strong>
                </div>

                <div>
                    ⏰ Working Hours
                    <strong>${escapeHTML(job.hours)}</strong>
                </div>

                <div>
                    👥 Vacancies
                    <strong>${escapeHTML(job.vacancies)}</strong>
                </div>

            </div>

            <button onclick="openJob('${job.id}')">
                View Details →
            </button>
        `;

        list.appendChild(card);

    });

}

// CLEAR FILTERS

function clearFilters() {

    document.getElementById("searchInput").value = "";
    document.getElementById("locationInput").value = "";
    document.getElementById("categoryFilter").value = "";

    displayJobs();

}

// CATEGORY FILTER

function filterCategory(category) {

    showPage("jobs");

    document.getElementById("categoryFilter").value = category;

    displayJobs();

}

// JOB DETAILS

function openJob(id) {

    const job = jobs.find(job => job.id === id);

    if (!job) return;

    selectedJobId = id;

    const alreadyApplied = currentUser &&
        applications.some(app =>
            app.jobId === id && app.seekerId === currentUser.id
        );

    document.getElementById("modalContent").innerHTML = `

        <span class="job-category">${escapeHTML(job.category)}</span>

        <h2>${escapeHTML(job.title)}</h2>

        <p><strong>Company:</strong> ${escapeHTML(job.company)}</p>

        <p><strong>Location:</strong> ${escapeHTML(job.location)}</p>

        <p><strong>Salary:</strong> ₹${escapeHTML(job.salary)} / month</p>

        <p><strong>Working Hours:</strong> ${escapeHTML(job.hours)}</p>

        <p><strong>Vacancies:</strong> ${escapeHTML(job.vacancies)}</p>

        <p><strong>Experience:</strong> ${escapeHTML(job.experience)}</p>

        <p><strong>Education:</strong> ${escapeHTML(job.education)}</p>

        <p><strong>Skills:</strong> ${escapeHTML(job.skills || "Not specified")}</p>

        <p><strong>Description:</strong><br>
        ${escapeHTML(job.description)}</p>

        <p><strong>Posted By:</strong> ${escapeHTML(job.employerName)}</p>

        <button class="apply-modal" onclick="applyJob()"
            ${alreadyApplied ? "disabled" : ""}>
            ${alreadyApplied ? "Already Applied" : "Apply for This Job"}
        </button>

    `;

    document.getElementById("jobModal").classList.add("show");

}

function closeModal() {
    document.getElementById("jobModal").classList.remove("show");
}

// APPLY FOR JOB

function applyJob() {

    if (!currentUser) {

        closeModal();

        showNotification("Please login to apply!");

        showPage("login");

        return;
    }

    if (currentUser.role !== "seeker") {

        showNotification("Only job seekers can apply!");

        return;
    }

    const job = jobs.find(job => job.id === selectedJobId);

    if (!job) return;

    const alreadyApplied = applications.some(app =>
        app.jobId === selectedJobId &&
        app.seekerId === currentUser.id
    );

    if (alreadyApplied) {

        showNotification("You already applied for this job!");

        return;
    }

    const application = {

        id: Date.now().toString(),

        jobId: job.id,

        seekerId: currentUser.id,

        seekerName: currentUser.name,

        seekerPhone: currentUser.phone,

        seekerEmail: currentUser.email,

        seekerLocation: currentUser.location,

        seekerSkills: currentUser.skills,

        status: "Pending",

        date: new Date().toLocaleDateString()

    };

    applications.push(application);

    saveData();

    closeModal();

    showNotification("Application submitted successfully!");

    showPage("dashboard");

}

// DASHBOARD

function displayDashboard() {

    if (!currentUser) {

        showPage("login");

        return;
    }

    const stats = document.getElementById("dashboardStats");

    const list = document.getElementById("dashboardList");

    list.innerHTML = "";

    if (currentUser.role === "employer") {

        document.getElementById("dashboardTitle").textContent =
            "Employer Dashboard";

        document.getElementById("dashboardSubtitle").textContent =
            "Manage your job postings and applicants.";

        document.getElementById("dashboardListTitle").textContent =
            "My Job Postings & Applicants";

        const myJobs = jobs.filter(job =>
            job.employerId === currentUser.id
        );

        const myApplications = applications.filter(app =>
            myJobs.some(job => job.id === app.jobId)
        );

        stats.innerHTML = `

            <div class="dashboard-stat">
                <h2>${myJobs.length}</h2>
                <p>Posted Jobs</p>
            </div>

            <div class="dashboard-stat">
                <h2>${myApplications.length}</h2>
                <p>Total Applicants</p>
            </div>

            <div class="dashboard-stat">
                <h2>${myApplications.filter(app => app.status === "Accepted").length}</h2>
                <p>Accepted Applicants</p>
            </div>

        `;

        if (myJobs.length === 0) {

            list.innerHTML = `
                <div class="dashboard-item">
                    <h3>No Jobs Posted Yet</h3>
                    <p>Start by posting your first job opportunity.</p>
                    <div class="dashboard-actions">
                        <button class="accept-btn" onclick="showPage('postJob')">
                            Post New Job
                        </button>
                    </div>
                </div>
            `;

            return;
        }

        myJobs.forEach(job => {

            const jobApplications = applications.filter(app =>
                app.jobId === job.id
            );

            const item = document.createElement("div");

            item.className = "dashboard-item";

            item.innerHTML = `

                <h3>${escapeHTML(job.title)}</h3>

                <p>📍 ${escapeHTML(job.location)}</p>

                <p>💰 ₹${escapeHTML(job.salary)} / month</p>

                <p>👥 ${jobApplications.length} Applicants</p>

                <div class="dashboard-actions">

                    <button class="accept-btn"
                        onclick="viewApplicants('${job.id}')">
                        View Applicants
                    </button>

                    <button class="delete-btn"
                        onclick="deleteJob('${job.id}')">
                        Delete Job
                    </button>

                </div>

            `;

            list.appendChild(item);

        });

    } else {

        document.getElementById("dashboardTitle").textContent =
            "Job Seeker Dashboard";

        document.getElementById("dashboardSubtitle").textContent =
            "Track your applications and discover opportunities.";

        document.getElementById("dashboardListTitle").textContent =
            "My Job Applications";

        const myApplications = applications.filter(app =>
            app.seekerId === currentUser.id
        );

        stats.innerHTML = `

            <div class="dashboard-stat">
                <h2>${myApplications.length}</h2>
                <p>Total Applications</p>
            </div>

            <div class="dashboard-stat">
                <h2>${myApplications.filter(app => app.status === "Accepted").length}</h2>
                <p>Accepted</p>
            </div>

            <div class="dashboard-stat">
                <h2>${myApplications.filter(app => app.status === "Pending").length}</h2>
                <p>Pending</p>
            </div>

        `;

        if (myApplications.length === 0) {

            list.innerHTML = `
                <div class="dashboard-item">
                    <h3>No Applications Yet</h3>
                    <p>Explore available jobs and apply today.</p>
                    <div class="dashboard-actions">
                        <button class="accept-btn" onclick="showPage('jobs')">
                            Find Jobs
                        </button>
                    </div>
                </div>
            `;

            return;
        }

        myApplications.forEach(app => {

            const job = jobs.find(job => job.id === app.jobId);

            const item = document.createElement("div");

            item.className = "dashboard-item";

            item.innerHTML = `

                <h3>${escapeHTML(job ? job.title : "Job No Longer Available")}</h3>

                <p>Application Date: ${escapeHTML(app.date)}</p>

                <p>Status:
                    <span class="status-label">${escapeHTML(app.status)}</span>
                </p>

            `;

            list.appendChild(item);

        });

    }

}

// VIEW APPLICANTS

function viewApplicants(jobId) {

    const job = jobs.find(job => job.id === jobId);

    if (!job || job.employerId !== currentUser.id) return;

    const jobApplications = applications.filter(app =>
        app.jobId === jobId
    );

    document.getElementById("dashboardListTitle").textContent =
        "Applicants for " + job.title;

    const list = document.getElementById("dashboardList");

    list.innerHTML = "";

    if (jobApplications.length === 0) {

        list.innerHTML = `
            <div class="dashboard-item">
                <h3>No Applicants Yet</h3>
                <p>Applicants will appear here when someone applies.</p>
            </div>
        `;

        return;
    }

    jobApplications.forEach(app => {

        const item = document.createElement("div");

        item.className = "dashboard-item";

        item.innerHTML = `

            <h3>${escapeHTML(app.seekerName)}</h3>

            <p>📞 Phone: ${escapeHTML(app.seekerPhone)}</p>

            <p>📧 Email: ${escapeHTML(app.seekerEmail)}</p>

            <p>📍 Location: ${escapeHTML(app.seekerLocation)}</p>

            <p>Skills: ${escapeHTML(app.seekerSkills || "Not specified")}</p>

            <p>Status:
                <span class="status-label">${escapeHTML(app.status)}</span>
            </p>

            <div class="dashboard-actions">

                <button class="accept-btn"
                    onclick="updateApplication('${app.id}', 'Accepted')">
                    Accept
                </button>

                <button class="reject-btn"
                    onclick="updateApplication('${app.id}', 'Rejected')">
                    Reject
                </button>

            </div>

        `;

        list.appendChild(item);

    });

    const backButton = document.createElement("button");

    backButton.className = "submit-btn";

    backButton.textContent = "← Back to Dashboard";

    backButton.onclick = displayDashboard;

    list.appendChild(backButton);

}

// UPDATE APPLICATION STATUS

function updateApplication(id, status) {

    const app = applications.find(app => app.id === id);

    if (!app) return;

    const job = jobs.find(job => job.id === app.jobId);

    if (!job || job.employerId !== currentUser.id) return;

    app.status = status;

    saveData();

    showNotification("Application status updated!");

    viewApplicants(job.id);

}

// DELETE JOB

function deleteJob(id) {

    const job = jobs.find(job => job.id === id);

    if (!job || job.employerId !== currentUser.id) return;

    if (!confirm("Are you sure you want to delete this job?")) {
        return;
    }

    jobs = jobs.filter(job => job.id !== id);

    saveData();

    showNotification("Job deleted successfully!");

    displayDashboard();

}

// BASIC HTML ESCAPING

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}

// INITIALIZE

updateHeader();

displayJobs();

showPage("home");