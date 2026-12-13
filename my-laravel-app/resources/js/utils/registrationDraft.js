const DRAFT_KEY = "worklancer_registration_draft";

export function getRegistrationDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function updateRegistrationDraft(patch) {
  const current = getRegistrationDraft();
  const next = { ...current, ...patch };
  localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
  return next;
}

export function clearRegistrationDraft() {
  localStorage.removeItem(DRAFT_KEY);
}

export function hasStep1(draft = getRegistrationDraft()) {
  return Boolean(draft.name && draft.lastname && draft.email && draft.password);
}

export function hasStep2Account(draft = getRegistrationDraft()) {
  return hasStep1(draft) && Boolean(draft.name_user && draft.typeUser);
}

export function hasStep2Profile(draft = getRegistrationDraft()) {
  return (
    hasStep2Account(draft) &&
    Boolean(
      draft.jobTitle &&
      draft.specialization &&
      draft.bio &&
      Array.isArray(draft.skills) &&
      draft.skills.length > 0
    )
  );
}

export function hasPortfolioStep(draft = getRegistrationDraft()) {
  return (
    hasStep2Profile(draft) &&
    Array.isArray(draft.portfolios) &&
    draft.portfolios.length > 0
  );
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}
