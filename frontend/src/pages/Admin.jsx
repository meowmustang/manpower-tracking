import { useEffect, useState } from "react";
import api from "../api/api";
import { VENDORS } from "../utils/vendors";
import { clearAuth } from "../utils/auth";
import { useNavigate } from "react-router-dom";

export default function Admin() {
  const navigate = useNavigate();

  const [orls, setOrls] = useState([]);
  const [selectedOrl, setSelectedOrl] = useState(null);
  const [selectedVendors, setSelectedVendors] = useState([]);

  // ORL create form
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [empId, setEmpId] = useState("");
  const [department, setDepartment] = useState("");

  /* ---------------- LOAD ORL STAFF ---------------- */
  const loadOrls = async () => {
    const res = await api.get("/admin/orl");
    setOrls(res.data);
  };

  useEffect(() => {
    loadOrls();
  }, []);

  /* ---------------- CREATE ORL ---------------- */
  const createOrl = async () => {
    if (!name || !phone || !empId || !department) {
      alert("All fields required");
      return;
    }

    await api.post("/admin/orl", {
      name,
      phone,
      emp_id: empId,
      department,
    });

    alert("ORL created");
    setName("");
    setPhone("");
    setEmpId("");
    setDepartment("");
    loadOrls();
  };

  /* ---------------- SELECT ORL ---------------- */
  const selectOrl = (orl) => {
    setSelectedOrl(orl);
    setSelectedVendors(orl.vendors || []); // prefill assigned vendors
  };

  /* ---------------- TOGGLE VENDOR ---------------- */
  const toggleVendor = (vendor) => {
    setSelectedVendors((prev) =>
      prev.includes(vendor)
        ? prev.filter(v => v !== vendor)
        : [...prev, vendor]
    );
  };

  /* ---------------- ASSIGN VENDORS ---------------- */
  const assignVendors = async () => {
    if (!selectedOrl) return;

    if (selectedVendors.length === 0) {
      alert("Select at least one vendor");
      return;
    }

    await api.post("/admin/orl/assign-vendors", {
      orl_id: selectedOrl.id,
      vendors: selectedVendors,
    });

    alert("Vendors assigned successfully");
    loadOrls();
  };

  /* ---------------- LOGOUT ---------------- */
  const logout = () => {
    clearAuth();
    navigate("/login");
  };

  return (
    <div style={{ padding: 20 }}>

      {/* HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>Admin Panel</h2>
        <button onClick={logout}>Logout</button>
      </div>

      <div style={{ display: "flex", gap: 40, marginTop: 20 }}>

        {/* CREATE ORL */}
        <div>
          <h3>Create ORL Staff</h3>
          <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
          <input placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value)} />
          <input placeholder="Emp ID" value={empId} onChange={e => setEmpId(e.target.value)} />
          <input placeholder="Department" value={department} onChange={e => setDepartment(e.target.value)} />
          <button onClick={createOrl}>Create ORL</button>
        </div>

        {/* ORL LIST */}
        <div>
          <h3>ORL Staff</h3>
          {orls.map(o => (
            <div
              key={o.id}
              style={{
                cursor: "pointer",
                padding: 6,
                border: selectedOrl?.id === o.id ? "1px solid white" : "1px solid #333",
                marginBottom: 6
              }}
              onClick={() => selectOrl(o)}
            >
              <strong>{o.name}</strong>
              <div style={{ fontSize: 12 }}>
                {o.vendors.length ? o.vendors.join(", ") : "No vendors"}
              </div>
            </div>
          ))}
        </div>

        {/* ASSIGN VENDORS */}
        {selectedOrl && (
          <div>
            <h3>Assign Vendors – {selectedOrl.name}</h3>

            {VENDORS.map(v => (
              <div key={v}>
                <label>
                  <input
                    type="checkbox"
                    checked={selectedVendors.includes(v)}
                    onChange={() => toggleVendor(v)}
                  />
                  {v}
                </label>
              </div>
            ))}

            <button style={{ marginTop: 10 }} onClick={assignVendors}>
              Save Vendors
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
