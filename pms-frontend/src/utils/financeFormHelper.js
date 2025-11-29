/**
 * Safely prepares finance form data before sending to backend.
 * Ensures required fields are never null and applies defaults.
 * @param {Object} form - The form state
 * @param {Object} defaults - Default values for fields
 * @param {Array} requiredFields - Fields that must never be null
 * @returns {Object} Prepared payload
 */
export const prepareFinanceData = (form, defaults = {}, requiredFields = []) => {
  const data = {};

  for (const key in form) {
    let value = form[key];

    // Convert numeric fields
    if (["amount", "paid_amount"].includes(key)) {
      value = value ? Number(value) : defaults[key] ?? 0;
    } 
    // Convert ID fields
    else if (["project_id", "activity_id"].includes(key)) {
      value = value ? Number(value) : defaults[key] ?? null;
    } 
    // Strings
    else {
      value = value?.trim() || defaults[key] || null;
    }

    data[key] = value;
  }

  // Ensure required fields are not null
  for (const field of requiredFields) {
    if (data[field] === null || data[field] === "") {
      data[field] = defaults[field] || "N/A";
    }
  }

  return data;
};
