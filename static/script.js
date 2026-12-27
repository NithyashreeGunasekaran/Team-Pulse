/* =========================================
   TEAMPULSE - TEAM AVAILABILITY TRACKER
   Complete JavaScript
   ========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       1. GLOBAL VARIABLES
       ===================================== */

    let members = [];
    let currentFilter = "all";
    let searchText = "";
    let toastTimer;
    let isLoading = false;

    const memberGrid = document.getElementById("memberGrid");
    const emptyState = document.getElementById("emptyState");

    const searchInput = document.getElementById("searchInput");
    const refreshButton = document.getElementById("refreshButton");
    const themeToggle = document.getElementById("themeToggle");

    const filterButtons = document.querySelectorAll(".filter");

    const totalCount = document.getElementById("totalCount");
    const availableCount = document.getElementById("availableCount");
    const awayCount = document.getElementById("awayCount");
    const rateCount = document.getElementById("rateCount");

    const progressRing = document.getElementById("progressRing");
    const ringPercentage = document.getElementById("ringPercentage");

    const legendAvailable = document.getElementById("legendAvailable");
    const legendAway = document.getElementById("legendAway");

    const currentDate = document.getElementById("currentDate");

    const toast = document.getElementById("toast");
    const toastIcon = document.getElementById("toastIcon");
    const toastTitle = document.getElementById("toastTitle");
    const toastMessage = document.getElementById("toastMessage");
    const closeToast = document.getElementById("closeToast");


    /* =====================================
       2. COLOURFUL AVATAR PALETTE
       ===================================== */

    const avatarColours = [
        {
            background: "#E9DEFF",
            color: "#8059DF"
        },
        {
            background: "#DDF8E9",
            color: "#27805E"
        },
        {
            background: "#FFE5D8",
            color: "#D77855"
        },
        {
            background: "#DCE9FF",
            color: "#527AC3"
        },
        {
            background: "#FCE3F2",
            color: "#C85B98"
        },
        {
            background: "#FFF0C9",
            color: "#C69636"
        },
        {
            background: "#DDF5F5",
            color: "#329696"
        },
        {
            background: "#F0DFFF",
            color: "#A15ED2"
        }
    ];


    /* =====================================
       3. EMPLOYEE DESIGNATIONS
       ===================================== */

    const roles = [
        "Frontend Developer",
        "UI / UX Designer",
        "Backend Developer",
        "Project Manager",
        "Software Developer",
        "Quality Analyst",
        "Data Analyst",
        "Product Designer"
    ];


    /* =====================================
       4. DISPLAY CURRENT DATE
       ===================================== */

    function displayDate() {

        const today = new Date();

        const formattedDate = today.toLocaleDateString(
            "en-IN",
            {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );

        currentDate.textContent = formattedDate;
    }

    displayDate();


    /* =====================================
       5. GENERATE MEMBER INITIALS
       ===================================== */

    function getInitials(name) {

        if (!name) return "TM";

        return name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(word => word.charAt(0))
            .join("")
            .toUpperCase();
    }


    /* =====================================
       6. FORMAT EMPLOYEE ID
       ===================================== */

    function formatEmployeeId(id) {

        return "TP-" + String(id).padStart(3, "0");
    }


    /* =====================================
       7. NORMALIZE AVAILABILITY
       Supports Boolean, 0/1 and text
       ===================================== */

    function isAvailable(member) {

        const value =
            member.available ??
            member.availability ??
            member.status ??
            false;

        return (
            value === true ||
            value === 1 ||
            value === "1" ||
            String(value).toLowerCase() === "available"
        );
    }


    /* =====================================
       8. SHOW LOADING ANIMATION
       ===================================== */

    function showLoading() {

        emptyState.classList.add("hidden");

        memberGrid.innerHTML = `
            <div class="loading-state">
                <div class="loader"></div>
                <p>Bringing your team together...</p>
            </div>
        `;
    }


    /* =====================================
       9. FETCH MEMBERS FROM FLASK
       ===================================== */

    async function loadMembers(showMessage = false) {

        if (isLoading) return;

        isLoading = true;
        refreshButton.disabled = true;

        showLoading();

        try {

            const response = await fetch("/members", {
                method: "GET",
                headers: {
                    "Accept": "application/json"
                },
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error("Unable to load members.");
            }

            const data = await response.json();

            if (!Array.isArray(data)) {
                throw new Error("Invalid member data.");
            }

            members = data.map((member, index) => ({
                id: member.id,
                name: member.name || "Team Member",
                role: member.role || roles[index % roles.length],
                available: isAvailable(member),
                colour: avatarColours[
                    index % avatarColours.length
                ],
                updating: false
            }));

            renderMembers();
            updateStatistics();

            if (showMessage) {

                showToast(
                    "Team refreshed!",
                    "Latest availability loaded successfully.",
                    "success"
                );
            }

        } catch (error) {

            memberGrid.innerHTML = `
                <div class="empty-state">
                    <div>⚠️</div>
                    <h3>Unable to load team!</h3>
                    <p>
                        Check your Flask server and try again.
                    </p>
                </div>
            `;

            showToast(
                "Connection error!",
                "Could not load team members.",
                "error"
            );

        } finally {

            isLoading = false;
            refreshButton.disabled = false;
        }
    }


    /* =====================================
       10. CREATE EMPLOYEE CARD
       ===================================== */

    function createMemberCard(member) {

        const card = document.createElement("article");

        card.className = "member-card";

        const statusClass = member.available
            ? "available"
            : "away";

        const statusText = member.available
            ? "Available"
            : "Away";

        const statusMessage = member.available
            ? "✦ Ready to collaborate"
            : "☕ Taking a little break";

        card.style.setProperty(
            "--avatar-bg",
            member.colour.background
        );

        card.style.setProperty(
            "--avatar-color",
            member.colour.color
        );

        /*
           Member name and role are inserted using
           textContent instead of innerHTML so that
           database text is displayed safely.
        */

        card.innerHTML = `
            <div class="member-top">

                <div class="member-avatar"></div>

                <div class="status-badge ${statusClass}">
                    <span class="status-dot"></span>
                    <span class="status-text"></span>
                </div>

            </div>

            <div class="member-info">

                <h3 class="member-name"></h3>

                <p class="member-role"></p>

                <span class="member-id"></span>

            </div>

            <div class="member-divider"></div>

            <div class="member-bottom">

                <small>WORK STATUS</small>

                <label class="switch">

                    <input type="checkbox"
                           class="status-toggle">

                    <span class="switch-slider"></span>

                </label>

            </div>

            <div class="member-message ${statusClass}">
            </div>
        `;

        card.querySelector(".member-avatar").textContent =
            getInitials(member.name);

        card.querySelector(".member-name").textContent =
            member.name;

        card.querySelector(".member-role").textContent =
            member.role;

        card.querySelector(".member-id").textContent =
            formatEmployeeId(member.id);

        card.querySelector(".status-text").textContent =
            statusText;

        card.querySelector(".member-message").textContent =
            statusMessage;

        const toggle = card.querySelector(".status-toggle");

        toggle.checked = member.available;
        toggle.disabled = member.updating;

        toggle.setAttribute(
            "aria-label",
            "Change availability for " + member.name
        );

        toggle.addEventListener("change", () => {

            updateAvailability(
                member.id,
                toggle.checked,
                toggle
            );
        });

        return card;
    }


    /* =====================================
       11. RENDER MEMBERS
       ===================================== */

    function renderMembers() {

        memberGrid.innerHTML = "";

        const filteredMembers = members.filter(member => {

            const matchesSearch =
                member.name
                    .toLowerCase()
                    .includes(searchText.toLowerCase()) ||
                member.role
                    .toLowerCase()
                    .includes(searchText.toLowerCase()) ||
                formatEmployeeId(member.id)
                    .toLowerCase()
                    .includes(searchText.toLowerCase());

            let matchesFilter = true;

            if (currentFilter === "available") {
                matchesFilter = member.available;
            }

            if (currentFilter === "away") {
                matchesFilter = !member.available;
            }

            return matchesSearch && matchesFilter;
        });

        if (filteredMembers.length === 0) {

            emptyState.classList.remove("hidden");
            return;
        }

        emptyState.classList.add("hidden");

        filteredMembers.forEach(member => {

            memberGrid.appendChild(
                createMemberCard(member)
            );
        });
    }


    /* =====================================
       12. UPDATE LIVE STATISTICS
       ===================================== */

    function updateStatistics() {

        const total = members.length;

        const available = members.filter(
            member => member.available
        ).length;

        const away = total - available;

        const percentage = total === 0
            ? 0
            : Math.round((available / total) * 100);

        totalCount.textContent =
            String(total).padStart(2, "0");

        availableCount.textContent =
            String(available).padStart(2, "0");

        awayCount.textContent =
            String(away).padStart(2, "0");

        rateCount.textContent = percentage + "%";

        legendAvailable.textContent = available;
        legendAway.textContent = away;

        ringPercentage.textContent = percentage + "%";

        const degrees = (available / Math.max(total, 1)) * 360;

        const remainingColour =
            document.body.classList.contains("dark-mode")
                ? "#413B50"
                : "#E8E5EE";

        progressRing.style.background = `
            conic-gradient(
                #6BD5A7 ${degrees}deg,
                ${remainingColour} ${degrees}deg
            )
        `;
    }


    /* =====================================
       13. UPDATE AVAILABILITY IN DATABASE
       ===================================== */

    async function updateAvailability(
        memberId,
        newStatus,
        toggle
    ) {

        const member = members.find(
            item => item.id === memberId
        );

        if (!member || member.updating) return;

        const previousStatus = member.available;

        /*
           Do not permanently change the card until
           the Flask server confirms the update.
        */

        toggle.checked = previousStatus;

        member.updating = true;
        toggle.disabled = true;

        refreshButton.disabled = true;

        try {

            const response = await fetch(
                `/members/${encodeURIComponent(memberId)}`,
                {
                    method: "PATCH",

                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },

                    body: JSON.stringify({
                        available: newStatus
                    })
                }
            );

            if (!response.ok) {

                throw new Error(
                    "Server rejected the status update."
                );
            }

            /*
               Update the frontend only after
               receiving a successful server response.
            */

            member.available = newStatus;

            member.updating = false;

            renderMembers();
            updateStatistics();

            if (newStatus) {

                showToast(
                    "Back online! ✨",
                    `${member.name} is now available.`,
                    "success"
                );

            } else {

                showToast(
                    "Taking a break ☕",
                    `${member.name} is now away.`,
                    "success"
                );
            }

        } catch (error) {

            /*
               Restore the previous status when
               the request is unsuccessful.
            */

            member.available = previousStatus;
            member.updating = false;

            toggle.checked = previousStatus;

            renderMembers();
            updateStatistics();

            showToast(
                "Oops! Something went wrong.",
                "Previous status restored. Please refresh to confirm the saved status.",
                "error"
            );

        } finally {

            refreshButton.disabled = false;
        }
    }


    /* =====================================
       14. LIVE SEARCH FUNCTIONALITY
       ===================================== */

    searchInput.addEventListener("input", event => {

        searchText = event.target.value.trim();

        renderMembers();
    });


    /* =====================================
       15. FILTER BUTTONS
       ===================================== */

    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            filterButtons.forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");

            currentFilter = button.dataset.filter;

            renderMembers();
        });
    });


    /* =====================================
       16. REFRESH BUTTON
       ===================================== */

    refreshButton.addEventListener("click", () => {

        if (members.some(member => member.updating)) {
            return;
        }

        loadMembers(true);
    });


    /* =====================================
       17. DARK AND LIGHT MODE
       ===================================== */

    function applyTheme(theme) {

        if (theme === "dark") {

            document.body.classList.add("dark-mode");

            themeToggle.textContent = "☀️";

            themeToggle.setAttribute(
                "aria-label",
                "Switch to light mode"
            );

        } else {

            document.body.classList.remove("dark-mode");

            themeToggle.textContent = "🌙";

            themeToggle.setAttribute(
                "aria-label",
                "Switch to dark mode"
            );
        }

        updateStatistics();
    }

    const savedTheme =
        localStorage.getItem("teamPulseTheme") || "light";

    applyTheme(savedTheme);

    themeToggle.addEventListener("click", () => {

        const newTheme =
            document.body.classList.contains("dark-mode")
                ? "light"
                : "dark";

        localStorage.setItem(
            "teamPulseTheme",
            newTheme
        );

        applyTheme(newTheme);
    });


    /* =====================================
       18. BEAUTIFUL TOAST NOTIFICATIONS
       ===================================== */

    function showToast(title, message, type = "success") {

        clearTimeout(toastTimer);

        toast.classList.remove("show", "error");

        toastTitle.textContent = title;
        toastMessage.textContent = message;

        if (type === "error") {

            toast.classList.add("error");

            toastIcon.textContent = "!";
            toast.setAttribute("role", "alert");

        } else {

            toastIcon.textContent = "✓";
            toast.setAttribute("role", "status");
        }

        toast.classList.add("show");

        toastTimer = setTimeout(() => {

            toast.classList.remove("show");

        }, 3500);
    }

    closeToast.addEventListener("click", () => {

        clearTimeout(toastTimer);

        toast.classList.remove("show");
    });


    /* =====================================
       19. NAVIGATION ACTIVE EFFECT
       ===================================== */

    const navigationLinks = document.querySelectorAll(
        ".navbar nav a"
    );

    navigationLinks.forEach(link => {

        link.addEventListener("click", () => {

            navigationLinks.forEach(item => {
                item.classList.remove("active");
            });

            link.classList.add("active");
        });
    });


    /* =====================================
       20. INITIAL WEBSITE LOAD
       ===================================== */

    loadMembers();

});