export interface LocalUser {
  id: number;
  name: string;
  email: string;
  password: string;
  profilePic?: string;
}

const USERS_KEY = "local_users_v1";
const CURRENT_USER_KEY = "local_current_user_v1";
const CUSTOM_COUNTRIES_KEY = "local_custom_countries_v1";
const DELETED_CODES_KEY = "local_deleted_country_codes_v1";
const SAVED_WEATHER_KEY = "local_saved_weather_v1";

const getUsers = (): LocalUser[] => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
};

export const signupLocal = (name: string, email: string, password: string) => {
  const users = getUsers();
  const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    throw new Error("User already exists with this email");
  }
  const newUser: LocalUser = {
    id: Date.now(),
    name,
    email,
    password,
    profilePic: "",
  };
  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return { id: newUser.id, name: newUser.name, email: newUser.email };
};

export const loginLocal = (email: string, password: string) => {
  const users = getUsers();
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    throw new Error("User not found. Please sign up first.");
  }
  if (user.password !== password) {
    throw new Error("Invalid Credentials");
  }
  const token = `local-token-${user.id}`;
  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    profilePic: user.profilePic || "",
  };
  localStorage.setItem("token", token);
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
  return { token, user: safeUser };
};

export const getProfileLocal = () => {
  try {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY) || "null");
  } catch {
    return null;
  }
};

export const updateProfileLocal = (data: { name: string; email: string; profilePic?: string }) => {
  const current = getProfileLocal();
  const updated = {
    id: current?.id || Date.now(),
    name: data.name,
    email: data.email,
    profilePic: data.profilePic || current?.profilePic || "",
  };
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updated));

  const users = getUsers().map((u) =>
    u.id === updated.id
      ? { ...u, name: updated.name, email: updated.email, profilePic: updated.profilePic }
      : u
  );
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return updated;
};

export const getCustomCountriesLocal = () => {
  try {
    return JSON.parse(localStorage.getItem(CUSTOM_COUNTRIES_KEY) || "[]");
  } catch {
    return [];
  }
};

export const saveCustomCountriesLocal = (items: any[]) => {
  localStorage.setItem(CUSTOM_COUNTRIES_KEY, JSON.stringify(items));
};

export const getDeletedCountryCodesLocal = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(DELETED_CODES_KEY) || "[]");
  } catch {
    return [];
  }
};

export const saveDeletedCountryCodesLocal = (codes: string[]) => {
  localStorage.setItem(DELETED_CODES_KEY, JSON.stringify(codes));
};

export const getSavedWeatherLocal = () => {
  try {
    return JSON.parse(localStorage.getItem(SAVED_WEATHER_KEY) || "[]");
  } catch {
    return [];
  }
};

export const saveWeatherLocal = (items: any[]) => {
  localStorage.setItem(SAVED_WEATHER_KEY, JSON.stringify(items));
};
