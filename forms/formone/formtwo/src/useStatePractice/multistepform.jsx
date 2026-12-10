import { useState } from "react";

export const MultiStepForm = () => {
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    name: "",
    email: "",
    city: "",
    pincode: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const nextStep = () => {
    setStep((prev) => prev + 1);
  };

  const previousStep = () => {
    setStep((prev) => prev - 1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("Final Data:", form);
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Step {step}</h2>

      {step === 1 && (
        <>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Name"
          />

          <input
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email"
          />

          <button type="button" onClick={nextStep}>
            Next
          </button>
        </>
      )}

      {step === 2 && (
        <>
          <input
            name="city"
            value={form.city}
            onChange={handleChange}
            placeholder="City"
          />

          <input
            name="pincode"
            value={form.pincode}
            onChange={handleChange}
            placeholder="Pincode"
          />

          <button type="button" onClick={previousStep}>
            Back
          </button>

          <button type="submit">Submit</button>
        </>
      )}
    </form>
  );
};
