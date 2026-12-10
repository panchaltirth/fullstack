import { useEffect, useState } from "react";
import Select from "react-select";
import Joi from "joi";
import api from "../api/client";

const schema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .required(),
  password: Joi.string().allow("").min(8),
  dateOfBirth: Joi.string().allow(""),
  gender: Joi.string().allow(""),
  about: Joi.string().max(3000).allow(""),
});
const skillOptions = [
  "C",
  "Java",
  "Python",
  "Node.js",
  "React.js",
  "SQL",
  "Docker",
].map((x) => ({ value: x, label: x }));
const blankJob = () => ({
  companyName: "",
  jobTitle: "",
  employmentType: "Full-time",
  currentlyWorking: false,
  workMode: "On-site",
  experienceLevel: "Junior",
  description: "",
  skills: [],
  benefits: [],
});
export default function UserForm({ initial = {}, editing = false, onSubmit }) {
  const [form, setForm] = useState(() => ({
    name: initial.name || "",
    email: initial.email || "",
    password: "",
    dateOfBirth: initial.date_of_birth?.slice(0, 10) || "",
    gender: initial.gender || "",
    about: initial.about || "",
    countryId: initial.country_id || "",
    stateId: initial.state_id || "",
    cityId: initial.city_id || "",
    hobbies: initial.hobbies || [],
    skills: initial.skills || [],
    employment: initial.employment?.map((j) => ({
      companyName: j.company_name,
      jobTitle: j.job_title,
      existingLogoFileId: j.logoFileId || null,
      employmentType: j.employment_type || "Full-time",
      currentlyWorking: !!j.currently_working,
      workMode: j.work_mode || "On-site",
      experienceLevel: j.experience_level || "Junior",
      description: j.description || "",
      skills: j.skills || [],
      benefits: j.benefits || [],
    })) || [blankJob()],
  }));
  const [countries, setCountries] = useState([]),
    [states, setStates] = useState([]),
    [cities, setCities] = useState([]),
    [error, setError] = useState("");
  useEffect(() => {
    api.get("/locations/countries").then((r) => setCountries(r.data.data));
  }, []);
  useEffect(() => {
    if (form.countryId)
      api
        .get(`/locations/states/${form.countryId}`)
        .then((r) => setStates(r.data.data));
    else setStates([]);
  }, [form.countryId]);
  useEffect(() => {
    if (form.stateId)
      api
        .get(`/locations/cities/${form.stateId}`)
        .then((r) => setCities(r.data.data));
    else setCities([]);
  }, [form.stateId]);
  const set = (k, v) => setForm((old) => ({ ...old, [k]: v }));
  const job = (i, k, v) =>
    setForm((old) => ({
      ...old,
      employment: old.employment.map((x, n) =>
        n === i ? { ...x, [k]: v } : x,
      ),
    }));
  function addJob() {
    set("employment", [...form.employment, blankJob()]);
  }
  function removeJob(i) {
    set(
      "employment",
      form.employment.filter((_, n) => n !== i),
    );
  }
  async function submit(e) {
    e.preventDefault();
    console.log("Submitting form:", form);
    setError("");
    const { error } = schema.validate(form, { abortEarly: true });
    if (error) return setError(error.message);
    if (!editing && !form.password) return setError("Password is required.");
    for (let i = 0; i < form.employment.length; i++) {
      const j = form.employment[i];
      if ((j.companyName && !j.jobTitle) || (!j.companyName && j.jobTitle))
        return setError(
          `Employment ${i + 1}: enter both company and job title.`,
        );
    }
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) =>
      fd.append(
        k,
        ["hobbies", "skills", "employment"].includes(k) ? JSON.stringify(v) : v,
      ),
    );
    const profile = e.currentTarget.profilePhoto.files[0];
    if (profile) fd.append("profilePhoto", profile);
    for (const f of e.currentTarget.documents.files) fd.append("documents", f);
    form.employment.forEach((_, i) => {
      const f = e.currentTarget[`employmentLogo_${i}`]?.files?.[0];
      if (f) fd.append(`employmentLogo_${i}`, f);
    });
    try {
      await onSubmit(fd);
    } catch (err) {
      setError(err.response?.data?.message || "Save failed.");
    }
  }
  return (
    <form className="panel form" onSubmit={submit}>
      {error && <p className="error">{error}</p>}
      <h3>Personal details</h3>
      <div className="grid">
        <label>
          Full name
          <input
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            required
          />
        </label>
        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            required
          />
        </label>
        <label>
          Date of birth
          <input
            type="date"
            value={form.dateOfBirth}
            onChange={(e) => set("dateOfBirth", e.target.value)}
          />
        </label>
        <label>
          {editing ? "New password (optional)" : "Password"}
          <input
            type="password"
            value={form.password}
            onChange={(e) => set("password", e.target.value)}
            minLength="8"
            required={!editing}
          />
        </label>
        <label>
          Profile image
          <input
            name="profilePhoto"
            type="file"
            accept="image/jpeg,image/png,image/webp"
          />
        </label>
        <label>
          Documents — multiple files
          <input
            name="documents"
            type="file"
            multiple
            accept=".pdf,.doc,.docx,image/jpeg,image/png,image/webp"
          />
        </label>
        <label>
          Gender
          <select
            value={form.gender}
            onChange={(e) => set("gender", e.target.value)}
          >
            <option value="">Select</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </label>
        <div>
          <b>Hobbies</b>
          <div className="checks">
            {["Dance", "Sports", "Music"].map((x) => (
              <label className="inline" key={x}>
                <input
                  type="checkbox"
                  checked={form.hobbies.includes(x)}
                  onChange={(e) =>
                    set(
                      "hobbies",
                      e.target.checked
                        ? [...form.hobbies, x]
                        : form.hobbies.filter((v) => v !== x),
                    )
                  }
                />
                {x}
              </label>
            ))}
          </div>
        </div>
        <label>
          IT skills
          <Select
            isMulti
            options={skillOptions}
            value={skillOptions.filter((x) => form.skills.includes(x.value))}
            onChange={(v) =>
              set(
                "skills",
                v.map((x) => x.value),
              )
            }
          />
        </label>
        <label>
          Country
          <select
            value={form.countryId}
            onChange={(e) =>
              setForm((o) => ({
                ...o,
                countryId: e.target.value,
                stateId: "",
                cityId: "",
              }))
            }
          >
            <option value="">Select</option>
            {countries.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          State
          <select
            value={form.stateId}
            disabled={!form.countryId}
            onChange={(e) =>
              setForm((o) => ({ ...o, stateId: e.target.value, cityId: "" }))
            }
          >
            <option value="">Select</option>
            {states.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          City
          <select
            value={form.cityId}
            disabled={!form.stateId}
            onChange={(e) => set("cityId", e.target.value)}
          >
            <option value="">Select</option>
            {cities.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        <label className="wide">
          About
          <textarea
            rows="3"
            value={form.about}
            onChange={(e) => set("about", e.target.value)}
          />
        </label>
      </div>
      <div className="row-between">
        <h3>Employment details</h3>
        <button type="button" className="secondary" onClick={addJob}>
          + Add employment
        </button>
      </div>
      {form.employment.map((j, i) => (
        <div className="job" key={i}>
          <div className="row-between">
            <b>Employment {i + 1}</b>
            <button
              type="button"
              className="danger"
              disabled={form.employment.length === 1}
              onClick={() => removeJob(i)}
            >
              − Remove
            </button>
          </div>
          <div className="grid">
            <label>
              Company name
              <input
                value={j.companyName}
                onChange={(e) => job(i, "companyName", e.target.value)}
              />
            </label>
            <label>
              Job title
              <input
                value={j.jobTitle}
                onChange={(e) => job(i, "jobTitle", e.target.value)}
              />
            </label>
            <label>
              Employment type
              <select
                value={j.employmentType}
                onChange={(e) => job(i, "employmentType", e.target.value)}
              >
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Contract</option>
                <option>Internship</option>
              </select>
            </label>
            <label>
              Experience level
              <select
                value={j.experienceLevel}
                onChange={(e) => job(i, "experienceLevel", e.target.value)}
              >
                <option>Junior</option>
                <option>Mid-level</option>
                <option>Senior</option>
                <option>Lead</option>
              </select>
            </label>
            <label>
              Work mode
              <div className="checks">
                {["On-site", "Remote", "Hybrid"].map((x) => (
                  <label className="inline" key={x}>
                    <input
                      type="radio"
                      name={`work-${i}`}
                      checked={j.workMode === x}
                      onChange={() => job(i, "workMode", x)}
                    />
                    {x}
                  </label>
                ))}
              </div>
            </label>
            <label>
              Currently working
              <div>
                <input
                  type="checkbox"
                  checked={j.currentlyWorking}
                  onChange={(e) => job(i, "currentlyWorking", e.target.checked)}
                />{" "}
                Yes
              </div>
            </label>
            <label>
              Employment skills
              <Select
                isMulti
                options={skillOptions}
                value={skillOptions.filter((x) => j.skills.includes(x.value))}
                onChange={(v) =>
                  job(
                    i,
                    "skills",
                    v.map((x) => x.value),
                  )
                }
              />
            </label>
            <label>
              Benefits
              <div className="checks">
                {["Health insurance", "Paid leave", "Bonus"].map((x) => (
                  <label className="inline" key={x}>
                    <input
                      type="checkbox"
                      checked={j.benefits.includes(x)}
                      onChange={(e) =>
                        job(
                          i,
                          "benefits",
                          e.target.checked
                            ? [...j.benefits, x]
                            : j.benefits.filter((v) => v !== x),
                        )
                      }
                    />
                    {x}
                  </label>
                ))}
              </div>
            </label>
            <label>
              Company logo
              <input
                name={`employmentLogo_${i}`}
                type="file"
                accept="image/jpeg,image/png,image/webp"
              />
            </label>
            <label className="wide">
              Description
              <textarea
                rows="2"
                value={j.description}
                onChange={(e) => job(i, "description", e.target.value)}
              />
            </label>
          </div>
        </div>
      ))}
      <button className="primary">
        {editing ? "Save changes" : "Create account"}
      </button>
    </form>
  );
}
