import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const TABLE_NAME = "clinic_patients";

const state = {
  supabase: null,
  patients: [],
  editingId: null,
};

const els = {
  connectionStatus: document.querySelector("#connectionStatus"),
  totalPatients: document.querySelector("#totalPatients"),
  waitingPatients: document.querySelector("#waitingPatients"),
  treatmentPatients: document.querySelector("#treatmentPatients"),
  donePatients: document.querySelector("#donePatients"),
  patientRows: document.querySelector("#patientRows"),
  searchInput: document.querySelector("#searchInput"),
  statusFilter: document.querySelector("#statusFilter"),
  configForm: document.querySelector("#configForm"),
  supabaseUrl: document.querySelector("#supabaseUrl"),
  supabaseKey: document.querySelector("#supabaseKey"),
  patientDialog: document.querySelector("#patientDialog"),
  patientForm: document.querySelector("#patientForm"),
  formMode: document.querySelector("#formMode"),
  toast: document.querySelector("#toast"),
};

const formFields = {
  id: document.querySelector("#patientId"),
  name: document.querySelector("#patientName"),
  phone: document.querySelector("#phone"),
  service: document.querySelector("#service"),
  doctor: document.querySelector("#doctor"),
  appointment_date: document.querySelector("#appointmentDate"),
  status: document.querySelector("#status"),
  complaint: document.querySelector("#complaint"),
};

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  window.setTimeout(() => els.toast.classList.remove("show"), 2800);
}

function setConnectionStatus(message, connected = false) {
  els.connectionStatus.textContent = message;
  els.connectionStatus.style.color = connected ? "#76e0c7" : "";
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return entities[char];
  });
}

function toDatetimeLocal(value) {
  if (!value) return "";
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function getFilteredPatients() {
  const search = els.searchInput.value.trim().toLowerCase();
  const status = els.statusFilter.value;

  return state.patients.filter((patient) => {
    const haystack = `${patient.name} ${patient.doctor} ${patient.service} ${patient.complaint}`.toLowerCase();
    const matchesSearch = !search || haystack.includes(search);
    const matchesStatus = !status || patient.status === status;
    return matchesSearch && matchesStatus;
  });
}

function renderStats() {
  els.totalPatients.textContent = state.patients.length;
  els.waitingPatients.textContent = state.patients.filter((item) => item.status === "Menunggu").length;
  els.treatmentPatients.textContent = state.patients.filter((item) => item.status === "Dalam Perawatan").length;
  els.donePatients.textContent = state.patients.filter((item) => item.status === "Selesai").length;
}

function statusClass(status) {
  if (status === "Menunggu") return "waiting";
  if (status === "Selesai") return "done";
  return "";
}

function renderPatients() {
  const rows = getFilteredPatients();
  renderStats();

  if (!rows.length) {
    els.patientRows.innerHTML = '<tr><td colspan="6" class="empty-state">Data pasien tidak ditemukan.</td></tr>';
    return;
  }

  els.patientRows.innerHTML = rows
    .map(
      (patient) => `
        <tr>
          <td>
            <div class="patient-name">${escapeHtml(patient.name)}</div>
            <div class="muted">${escapeHtml(patient.phone)}</div>
          </td>
          <td>
            <strong>${escapeHtml(patient.service)}</strong>
            <div class="muted">${escapeHtml(patient.complaint)}</div>
          </td>
          <td>${escapeHtml(patient.doctor)}</td>
          <td>${formatDate(patient.appointment_date)}</td>
          <td><span class="badge ${statusClass(patient.status)}">${escapeHtml(patient.status)}</span></td>
          <td>
            <div class="row-actions">
              <button type="button" data-action="edit" data-id="${escapeHtml(patient.id)}">Edit</button>
              <button type="button" class="danger" data-action="delete" data-id="${escapeHtml(patient.id)}">Hapus</button>
            </div>
          </td>
        </tr>
      `,
    )
    .join("");
}

function getSupabaseConfig() {
  return {
    url: localStorage.getItem("clinicCareSupabaseUrl") || "",
    key: localStorage.getItem("clinicCareSupabaseKey") || "",
  };
}

function initSupabase() {
  const config = getSupabaseConfig();
  els.supabaseUrl.value = config.url;
  els.supabaseKey.value = config.key;

  if (!config.url || !config.key) {
    setConnectionStatus("Belum terhubung");
    return false;
  }

  state.supabase = createClient(config.url, config.key);
  setConnectionStatus("Terhubung ke Supabase", true);
  return true;
}

async function loadPatients() {
  if (!state.supabase) return;

  const { data, error } = await state.supabase
    .from(TABLE_NAME)
    .select("*")
    .order("appointment_date", { ascending: true });

  if (error) {
    showToast(`Gagal memuat data: ${error.message}`);
    return;
  }

  state.patients = data || [];
  renderPatients();
}

function openForm(patient = null) {
  state.editingId = patient?.id || null;
  els.formMode.textContent = patient ? "Edit data" : "Tambah data";
  els.patientForm.reset();

  if (patient) {
    formFields.id.value = patient.id;
    formFields.name.value = patient.name;
    formFields.phone.value = patient.phone;
    formFields.service.value = patient.service;
    formFields.doctor.value = patient.doctor;
    formFields.appointment_date.value = toDatetimeLocal(patient.appointment_date);
    formFields.status.value = patient.status;
    formFields.complaint.value = patient.complaint;
  }

  els.patientDialog.showModal();
}

function closeForm() {
  els.patientDialog.close();
  state.editingId = null;
  els.patientForm.reset();
}

function readPatientForm() {
  return {
    name: formFields.name.value.trim(),
    phone: formFields.phone.value.trim(),
    service: formFields.service.value.trim(),
    doctor: formFields.doctor.value.trim(),
    appointment_date: new Date(formFields.appointment_date.value).toISOString(),
    status: formFields.status.value,
    complaint: formFields.complaint.value.trim(),
  };
}

async function savePatient(event) {
  event.preventDefault();

  if (!state.supabase) {
    showToast("Hubungkan Supabase terlebih dahulu.");
    return;
  }

  const payload = readPatientForm();
  const isEditing = Boolean(state.editingId);
  const request = state.editingId
    ? state.supabase.from(TABLE_NAME).update(payload).eq("id", state.editingId)
    : state.supabase.from(TABLE_NAME).insert(payload);

  const { error } = await request;

  if (error) {
    showToast(`Gagal menyimpan: ${error.message}`);
    return;
  }

  closeForm();
  showToast(isEditing ? "Data pasien diperbarui." : "Data pasien ditambahkan.");
  await loadPatients();
}

async function deletePatient(id) {
  if (!state.supabase) {
    showToast("Hubungkan Supabase terlebih dahulu.");
    return;
  }

  const patient = state.patients.find((item) => String(item.id) === String(id));
  const confirmed = window.confirm(`Hapus data ${patient?.name || "pasien ini"}?`);
  if (!confirmed) return;

  const { error } = await state.supabase.from(TABLE_NAME).delete().eq("id", id);

  if (error) {
    showToast(`Gagal menghapus: ${error.message}`);
    return;
  }

  showToast("Data pasien dihapus.");
  await loadPatients();
}

els.configForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  localStorage.setItem("clinicCareSupabaseUrl", els.supabaseUrl.value.trim());
  localStorage.setItem("clinicCareSupabaseKey", els.supabaseKey.value.trim());

  if (initSupabase()) {
    showToast("Konfigurasi Supabase disimpan.");
    await loadPatients();
  }
});

els.patientForm.addEventListener("submit", savePatient);
els.searchInput.addEventListener("input", renderPatients);
els.statusFilter.addEventListener("change", renderPatients);

document.querySelector("#addPatientBtn").addEventListener("click", () => openForm());
document.querySelector("#openPatientForm").addEventListener("click", () => openForm());
document.querySelector("#closeDialog").addEventListener("click", closeForm);
document.querySelector("#cancelForm").addEventListener("click", closeForm);

els.patientRows.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const patient = state.patients.find((item) => String(item.id) === button.dataset.id);
  if (button.dataset.action === "edit" && patient) openForm(patient);
  if (button.dataset.action === "delete") deletePatient(button.dataset.id);
});

if (initSupabase()) {
  loadPatients();
} else {
  renderPatients();
}
