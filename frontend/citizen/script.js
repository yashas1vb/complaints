/* ------------------------------------------------------------
   script.js – PRODUCTION MODE (FIXED IMAGE UPLOAD FLOW)
   Sends complaint to Node, Node uploads image, THEN Node calls AI
-------------------------------------------------------------- */

// ---------------------- SELECT ELEMENTS ----------------------
const subjectInput = document.getElementById("subject");
const deptSelect = document.getElementById("department");
const descInput = document.getElementById("description");
const placeInput = document.getElementById("place");
const dateInput = document.getElementById("incidentDate");
const uploadInput = document.getElementById("imageUpload");

// Citizen Details
const citizenName = document.getElementById("citizenName");
const citizenMobile = document.getElementById("citizenMobile");
const citizenEmail = document.getElementById("citizenEmail");
const citizenAddress = document.getElementById("citizenAddress");
const citizenCity = document.getElementById("citizenCity");
const citizenState = document.getElementById("citizenState");
const citizenPIN = document.getElementById("citizenPIN");

const submitBtn = document.getElementById("submitComplaint");

// Image upload state
let selectedImageFile = null;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

// GPS
let gpsCoords = { lat: null, lon: null };

navigator.geolocation.getCurrentPosition(
    (pos) => {
        gpsCoords.lat = pos.coords.latitude;
        gpsCoords.lon = pos.coords.longitude;
    },
    (err) => console.warn("GPS Error:", err.message)
);

// ---------------------- IMAGE UPLOAD HANDLER ----------------------
uploadInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    
    if (!file) {
        selectedImageFile = null;
        updateImagePreview(null);
        return;
    }

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
        alert("❌ Invalid file type. Please upload JPEG, PNG, or WebP images only.");
        uploadInput.value = ""; // Clear input
        selectedImageFile = null;
        updateImagePreview(null);
        return;
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
        alert(`❌ File too large. Maximum size is ${MAX_FILE_SIZE / 1024 / 1024}MB. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB.`);
        uploadInput.value = ""; // Clear input
        selectedImageFile = null;
        updateImagePreview(null);
        return;
    }

    // Store the file and show preview
    selectedImageFile = file;
    updateImagePreview(file);
});

// Update image preview
function updateImagePreview(file) {
    const previewContainer = document.getElementById("imagePreview");
    
    if (!previewContainer) {
        // Create preview container if it doesn't exist
        const container = document.createElement("div");
        container.id = "imagePreview";
        container.className = "mt-2 p-3 bg-blue-50 border border-blue-200 rounded-md";
        uploadInput.parentElement.parentElement.insertBefore(container, uploadInput.parentElement.nextSibling);
    }

    const preview = document.getElementById("imagePreview");
    
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            preview.innerHTML = `
                <div class="flex items-center gap-3">
                    <img src="${e.target.result}" alt="Preview" class="h-16 w-16 object-cover rounded-md border border-gray-300" />
                    <div class="flex-1">
                        <p class="text-sm font-medium text-gray-700">✅ File selected</p>
                        <p class="text-xs text-gray-600">${file.name}</p>
                        <p class="text-xs text-gray-600">${(file.size / 1024).toFixed(2)} KB</p>
                    </div>
                    <button type="button" onclick="removeImage()" class="px-2 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200">Remove</button>
                </div>
            `;
        };
        reader.readAsDataURL(file);
    } else {
        preview.innerHTML = "";
    }
}

// Remove selected image
function removeImage() {
    selectedImageFile = null;
    uploadInput.value = "";
    updateImagePreview(null);
}

// ---------------------- SUBMIT COMPLAINT ----------------------
submitBtn.addEventListener("click", async (event) => {
    event.preventDefault();

    // Required fields
    if (!subjectInput.value || !descInput.value || !placeInput.value ||
        !citizenName.value || !citizenMobile.value) {
        alert("Please fill all required fields.");
        return;
    }

    // ----------- Prepare FormData (TEXT + IMAGE) -----------
    const formData = new FormData();
    formData.append("subject", subjectInput.value);
    formData.append("department", deptSelect.value);
    formData.append("description", descInput.value);
    formData.append("place", placeInput.value);
    formData.append("date", dateInput.value);

    // GPS
    formData.append("latitude", gpsCoords.lat);
    formData.append("longitude", gpsCoords.lon);

    // Citizen Details
    formData.append("citizenName", citizenName.value);
    formData.append("citizenMobile", citizenMobile.value);
    formData.append("citizenEmail", citizenEmail.value);
    formData.append("citizenAddress", citizenAddress.value);
    formData.append("citizenCity", citizenCity.value);
    formData.append("citizenState", citizenState.value);
    formData.append("citizenPIN", citizenPIN.value);

    // Image File (Optional, but validated if provided)
    if (selectedImageFile) {
        formData.append("image", selectedImageFile);
    }

    try {
        // Show loading indicator
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting...";

        // ----------- SEND EVERYTHING TO NODE BACKEND -----------
        // Node backend will:
        // 1. Upload image via multer
        // 2. Call AI server with saved filename
        // 3. Save complaint in DB

        const res = await fetch("http://localhost:5000/api/complaints", {
            method: "POST",
            body: formData
        });

        const data = await res.json();
        console.log("SERVER RESPONSE:", data);

        if (data.success) {
            alert("✅ Complaint submitted successfully!");
            window.location.reload();
        } else {
            const errorMsg = data.message || data.error || "Unknown error occurred";
            alert(`❌ Failed to submit complaint: ${errorMsg}`);
        }

    } catch (error) {
        console.error("Submit Error:", error);
        alert(`❌ Server error: ${error.message || "Unable to connect to server. Please try again."}`);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Complaint";
    }
});

// ---------------------- OFFICER LOGIN ----------------------
const officerLoginBtn = document.getElementById("officerLoginBtn");

if (officerLoginBtn) {
    officerLoginBtn.addEventListener("click", async () => {
        const email = document.getElementById("officerEmail").value.trim();
        const password = document.getElementById("officerPassword").value.trim();

        if (!email || !password) return alert("Enter login details");

        try {
            const res = await fetch("http://localhost:5000/api/auth/officer-login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();
            console.log("Login Response:", data);

            if (data.success) {
                localStorage.setItem("officer_token", data.token);
                alert("Login successful!");
                window.location.href = "/officer/dashboard.html";
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert("Server error");
        }
    });
}

// ---------------------- OFFICER SIGNUP ----------------------
document.getElementById("officerSignupBtn")?.addEventListener("click", async () => {
    const name = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;
    const confirmPassword = document.getElementById("signupConfirmPassword").value;
    const department = document.getElementById("signupDepartment").value;

    if (!name || !email || !password || !confirmPassword || !department)
        return alert("All fields are required");

    if (password !== confirmPassword)
        return alert("Passwords do not match");

    try {
        const res = await fetch("http://localhost:5000/api/auth/officer-signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name,
                email,
                password,
                department,
                role: "Officer"
            })
        });

        const data = await res.json();
        console.log("Signup Response:", data);

        if (data.success) {
            alert("Signup successful!");
            document.getElementById("officer-signup-modal").checked = false;
        } else {
            alert(data.message);
        }

    } catch (err) {
        alert("Server error");
    }
});
