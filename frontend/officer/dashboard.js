/* ------------------------------------------------------------
   dashboard.js
   Officer Dashboard Logic

   Features:
   ✔ Load complaints
   ✔ Filter by dept/category/urgency/status
   ✔ Update status
   ✔ Assign complaint to logged-in officer
   ✔ View complaint details (modal)
   ✔ Logout
------------------------------------------------------------- */

const API_BASE = "http://localhost:5000/api/officer";
const AUTH_API = "http://localhost:5000/api/auth";

const complaintsTable = document.getElementById("complaintsTable");
const detailsModal = document.getElementById("detailsModal");
const modalContent = document.getElementById("modalContent");
const closeModal = document.getElementById("closeModal");

// Filters
const filterDepartment = document.getElementById("filterDepartment");
const filterCategory = document.getElementById("filterCategory");
const filterUrgency = document.getElementById("filterUrgency");
const filterStatus = document.getElementById("filterStatus");

const applyFiltersBtn = document.getElementById("applyFilters");
const clearFiltersBtn = document.getElementById("clearFilters");
const logoutBtn = document.getElementById("logoutBtn");

// ------------------- JWT VALIDATION -----------------------
const token = localStorage.getItem("officerToken");

if (!token) {
  alert("Unauthorized. Please login again.");
  window.location.href = "../../index.html";
}

// ------------------- FETCH COMPLAINTS -----------------------
async function fetchComplaints(query = "") {
  try {
    const res = await fetch(`${API_BASE}?${query}`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await res.json();

    if (!data.success) {
      alert("Failed to load complaints.");
      return;
    }

    renderComplaints(data.complaints);

  } catch (error) {
    console.error("Fetch error:", error);
  }
}

// ------------------- RENDER TABLE -----------------------
function renderComplaints(list) {
  complaintsTable.innerHTML = "";

  if (list.length === 0) {
    complaintsTable.innerHTML = `
      <tr>
        <td colspan="6" class="p-4 text-center text-gray-500">
          No complaints match your filters.
        </td>
      </tr>`;
    return;
  }

  list.forEach((c) => {
    const row = document.createElement("tr");
    row.className = "border-b hover:bg-gray-50";

    row.innerHTML = `
      <td class="p-3 font-medium">${c.subject}</td>
      <td class="p-3">${c.category}</td>
      <td class="p-3">
        <span class="px-2 py-0.5 rounded-full text-xs ${
          c.urgency === "High"
            ? "bg-red-100 text-red-700"
            : c.urgency === "Medium"
            ? "bg-amber-100 text-amber-700"
            : "bg-green-100 text-green-700"
        }">${c.urgency}</span>
      </td>
      <td class="p-3">
        <select class="statusDropdown px-2 py-1 border rounded-md text-sm" data-id="${c._id}">
          <option ${c.status === "Pending" ? "selected" : ""}>Pending</option>
          <option ${c.status === "Assigned" ? "selected" : ""}>Assigned</option>
          <option ${c.status === "In Progress" ? "selected" : ""}>In Progress</option>
          <option ${c.status === "Resolved" ? "selected" : ""}>Resolved</option>
          <option ${c.status === "Rejected" ? "selected" : ""}>Rejected</option>
        </select>
      </td>
      <td class="p-3 text-gray-600">${new Date(c.createdAt).toLocaleDateString()}</td>

      <td class="p-3 flex gap-2">
        <button 
          class="viewBtn px-3 py-1 bg-blue-600 text-white rounded-md text-xs" 
          data-id="${c._id}">
          View
        </button>

        <button 
          class="assignBtn px-3 py-1 bg-green-600 text-white rounded-md text-xs" 
          data-id="${c._id}">
          Assign to Me
        </button>
      </td>
    `;

    complaintsTable.appendChild(row);
  });

  // Attach events
  document.querySelectorAll(".viewBtn").forEach((btn) =>
    btn.addEventListener("click", openDetailsModal)
  );

  document.querySelectorAll(".statusDropdown").forEach((dropdown) =>
    dropdown.addEventListener("change", updateStatus)
  );

  document.querySelectorAll(".assignBtn").forEach((btn) =>
    btn.addEventListener("click", assignComplaint)
  );
}

// ------------------- OPEN DETAILS MODAL -----------------------
async function openDetailsModal(e) {
  const id = e.target.dataset.id;

  try {
    const res = await fetch(`http://localhost:5000/api/complaints/${id}`);
    const data = await res.json();

    const c = data.complaint;

    modalContent.innerHTML = `
      <p><strong>Subject:</strong> ${c.subject}</p>
      <p><strong>Description:</strong> ${c.description}</p>
      <p><strong>Category:</strong> ${c.category}</p>
      <p><strong>Urgency:</strong> ${c.urgency}</p>
      <p><strong>Status:</strong> ${c.status}</p>
      <p><strong>Place:</strong> ${c.place}</p>
      <p><strong>Date:</strong> ${new Date(c.incidentDate).toLocaleDateString()}</p>
      <p><strong>Citizen:</strong> ${c.citizenInfo.name} (${c.citizenInfo.mobile})</p>
      <p><strong>GPS:</strong> ${c.latitude}, ${c.longitude}</p>

      ${
        c.imageUrl
          ? `<img src="http://localhost:5000${c.imageUrl}" class="mt-3 rounded-lg shadow-lg w-64" />`
          : "<p>No Image Provided</p>"
      }
    `;

    detailsModal.classList.remove("hidden");
    detailsModal.classList.add("flex");

  } catch (error) {
    console.error("Modal fetch error:", error);
  }
}

closeModal.addEventListener("click", () => {
  detailsModal.classList.add("hidden");
  detailsModal.classList.remove("flex");
});

// ------------------- UPDATE STATUS -----------------------
async function updateStatus(e) {
  const id = e.target.dataset.id;
  const status = e.target.value;

  try {
    const res = await fetch(`${API_BASE}/update-status/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });

    const data = await res.json();

    if (!data.success) {
      alert("Failed to update status.");
    }
  } catch (error) {
    console.error("Status update error:", error);
  }
}

// ------------------- ASSIGN COMPLAINT TO OFFICER -----------------------
async function assignComplaint(e) {
  const id = e.target.dataset.id;

  try {
    const res = await fetch(`${API_BASE}/assign/${id}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await res.json();

    if (data.success) {
      alert("Complaint assigned to you.");
      fetchComplaints();
    } else {
      alert("Failed to assign complaint.");
    }

  } catch (error) {
    console.error("Assignment error:", error);
  }
}

// ------------------- FILTER HANDLING -----------------------
applyFiltersBtn.addEventListener("click", () => {
  const params = new URLSearchParams();

  if (filterDepartment.value) params.append("department", filterDepartment.value);
  if (filterCategory.value) params.append("category", filterCategory.value);
  if (filterUrgency.value) params.append("urgency", filterUrgency.value);
  if (filterStatus.value) params.append("status", filterStatus.value);

  fetchComplaints(params.toString());
});

clearFiltersBtn.addEventListener("click", () => {
  filterDepartment.value = "";
  filterCategory.value = "";
  filterUrgency.value = "";
  filterStatus.value = "";

  fetchComplaints();
});

// ------------------- LOGOUT -----------------------
logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("officer_token");
  window.location.href = "../../index.html";
});

// Initial Load
fetchComplaints();
