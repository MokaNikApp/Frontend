// import React, { useState, useRef, useEffect } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { HiArrowRight } from "react-icons/hi";
// import { FcGoogle } from "react-icons/fc";
// import { FiEye, FiEyeOff, FiChevronDown } from "react-icons/fi";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import { State, City } from "country-state-city";
// import prof from "../../public/images/prof.png";
// import api from "../api/axios";

// /* ─── Nigerian states (local data, no API) ───────────────────────────────── */
// const NG_STATES = State.getStatesOfCountry("NG");

// /* Match a state name from OpenStreetMap/Photon to our local list */
// const matchState = (raw = "") =>
//   /federal capital/i.test(raw)
//     ? NG_STATES.find((s) => s.isoCode === "FC")
//     : NG_STATES.find(
//         (s) =>
//           s.name.toLowerCase() === raw.replace(/ state$/i, "").toLowerCase(),
//       );

// /* ─── Animations (plain CSS, no Tailwind config needed) ──────────────────── */
// const STYLES = `
// @keyframes su-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
// @keyframes su-fade{from{opacity:0}to{opacity:1}}
// @keyframes su-pop{from{opacity:0;transform:translateY(-6px) scale(.98)}to{opacity:1;transform:none}}
// @keyframes su-zoom{from{transform:scale(1.1)}to{transform:scale(1)}}
// @keyframes su-card{from{opacity:0;transform:translateY(24px) scale(.985)}to{opacity:1;transform:none}}
// .su-card{animation:su-card .6s cubic-bezier(.22,1,.36,1) both}
// .su-img{animation:su-zoom 1.8s cubic-bezier(.22,1,.36,1) both}
// .su-fade{animation:su-fade .9s ease both .3s}
// .su-up{animation:su-up .55s cubic-bezier(.22,1,.36,1) both}
// .su-pop{animation:su-pop .18s ease-out both}
// .su-stagger>*{animation:su-up .5s cubic-bezier(.22,1,.36,1) both}
// .su-stagger>*:nth-child(1){animation-delay:.15s}
// .su-stagger>*:nth-child(2){animation-delay:.22s}
// .su-stagger>*:nth-child(3){animation-delay:.29s}
// .su-stagger>*:nth-child(4){animation-delay:.36s}
// .su-stagger>*:nth-child(5){animation-delay:.43s}
// .su-stagger>*:nth-child(6){animation-delay:.50s}
// .su-stagger>*:nth-child(7){animation-delay:.57s}
// /* hide the browser's default dropdown arrow on State and City */
// input[list]::-webkit-calendar-picker-indicator{display:none!important;opacity:0}
// input[list]::-webkit-list-button{display:none!important}
// @media (prefers-reduced-motion:reduce){
//   .su-card,.su-img,.su-fade,.su-up,.su-pop,.su-stagger>*{animation:none!important}
// }
// `;

// /* ─── Validation ─────────────────────────────────────────────────────────── */
// const validate = (form) => {
//   const errors = {};
//   if (!form.firstName.trim()) errors.firstName = "First name is required";
//   else if (form.firstName.trim().length < 2)
//     errors.firstName = "At least 2 characters";

//   if (!form.lastName.trim()) errors.lastName = "Last name is required";
//   else if (form.lastName.trim().length < 2)
//     errors.lastName = "At least 2 characters";

//   if (!form.email.trim()) errors.email = "Email is required";
//   else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
//     errors.email = "Enter a valid email address";

//   if (!form.phoneNumber.trim()) {
//     errors.phoneNumber = "Phone number is required";
//   } else if (form.phoneNumber.replace(/\D/g, "").length < 10) {
//     errors.phoneNumber = "Phone number must be at least 10 digits";
//   }

//   if (!form.password) errors.password = "Password is required";
//   else if (form.password.length < 8) errors.password = "At least 8 characters";
//   else if (!/[A-Z]/.test(form.password))
//     errors.password = "Include one uppercase letter";
//   else if (!/[0-9]/.test(form.password))
//     errors.password = "Include at least one number";

//   if (!form.confirmPassword)
//     errors.confirmPassword = "Please confirm your password";
//   else if (form.password !== form.confirmPassword)
//     errors.confirmPassword = "Passwords do not match";

//   if (!form.address.trim()) errors.address = "Address is required";
//   if (!form.state.trim()) errors.state = "State is required";
//   if (!form.city.trim()) errors.city = "City is required";

//   return errors;
// };

// /* ─── Password Strength ───────────────────────────────────────────────────── */
// const getStrength = (pw) => {
//   if (!pw) return { level: 0, label: "", color: "bg-gray-200" };
//   let score = 0;
//   if (pw.length >= 8) score++;
//   if (/[A-Z]/.test(pw)) score++;
//   if (/[0-9]/.test(pw)) score++;
//   if (/[^A-Za-z0-9]/.test(pw)) score++;
//   if (score <= 1) return { level: 1, label: "Weak", color: "bg-red-500" };
//   if (score === 2) return { level: 2, label: "Fair", color: "bg-amber-500" };
//   if (score === 3) return { level: 3, label: "Good", color: "bg-blue-500" };
//   return { level: 4, label: "Strong", color: "bg-emerald-500" };
// };

// /* ─── Field ───────────────────────────────────────────────────────────────── */
// const Field = ({ label, error, hint, className = "", children }) => (
//   <div className={`flex flex-col gap-1 ${className}`}>
//     <label className="text-xs font-semibold text-gray-700">{label}</label>
//     {children}
//     {error ? (
//       <span className="flex items-center gap-1 text-xs text-red-500">
//         <span>⚠</span> {error}
//       </span>
//     ) : hint ? (
//       <span className="text-xs text-gray-400">{hint}</span>
//     ) : null}
//   </div>
// );

// /* ─── Spinner ─────────────────────────────────────────────────────────────── */
// const LoadingSpinner = () => (
//   <svg
//     className="animate-spin"
//     style={{ width: 16, height: 16 }}
//     viewBox="0 0 24 24"
//     fill="none"
//   >
//     <circle
//       style={{ opacity: 0.25 }}
//       cx="12"
//       cy="12"
//       r="10"
//       stroke="currentColor"
//       strokeWidth="4"
//     />
//     <path
//       style={{ opacity: 0.75 }}
//       fill="currentColor"
//       d="M4 12a8 8 0 018-8v8z"
//     />
//   </svg>
// );

// /* ─── Role tabs config ────────────────────────────────────────────────────── */
// const ROLES = [
//   { value: "customer", label: "Customer", short: "Customer" },
//   { value: "provider", label: "Become a Service Provider", short: "Provider" },
// ];

// /* ─── Main ────────────────────────────────────────────────────────────────── */
// const SignupPage = () => {
//   const navigate = useNavigate();

//   // role: "customer" | "provider"  — maps directly to what backend expects
//   const [role, setRole] = useState("customer");
//   const [loading, setLoading] = useState(false);
//   const [errors, setErrors] = useState({});
//   const [touched, setTouched] = useState({});
//   const [showPw, setShowPw] = useState(false);
//   const [showCpw, setShowCpw] = useState(false);

//   // Address autocomplete
//   const [suggestions, setSuggestions] = useState([]);
//   const [showSuggestions, setShowSuggestions] = useState(false);
//   const [searching, setSearching] = useState(false);
//   const debounceRef = useRef(null);
//   const abortRef = useRef(null);

//   // Clicking the chevron opens the State / City list
//   const stateInputRef = useRef(null);
//   const cityInputRef = useRef(null);
//   const openList = (ref) => {
//     const el = ref.current;
//     if (!el) return;
//     el.focus();
//     try {
//       el.showPicker?.();
//     } catch {
//       /* older browsers: the list opens when the user types */
//     }
//   };

//   const [form, setForm] = useState({
//     firstName: "",
//     lastName: "",
//     email: "",
//     phoneNumber: "",
//     password: "",
//     confirmPassword: "",
//     address: "",
//     state: "",
//     city: "",
//   });

//   // Clean up timers and in-flight requests when leaving the page
//   useEffect(() => {
//     return () => {
//       clearTimeout(debounceRef.current);
//       abortRef.current?.abort();
//     };
//   }, []);

//   const strength = getStrength(form.password);

//   // Cities depend on the chosen state
//   const selectedState = NG_STATES.find(
//     (s) => s.name.toLowerCase() === form.state.trim().toLowerCase(),
//   );
//   const cities = selectedState
//     ? City.getCitiesOfState("NG", selectedState.isoCode)
//     : [];

//   /* ── Address search (Photon, OpenStreetMap data, no API key) ── */
//   const searchAddress = (text, city, state) => {
//     clearTimeout(debounceRef.current);

//     if (text.trim().length < 3) {
//       abortRef.current?.abort();
//       setSuggestions([]);
//       setSearching(false);
//       return;
//     }

//     // Wait 350ms after the user stops typing
//     debounceRef.current = setTimeout(async () => {
//       abortRef.current?.abort();
//       const ctrl = new AbortController();
//       abortRef.current = ctrl;
//       setSearching(true);

//       try {
//         // City and state narrow the results, since street names repeat
//         const q = [text, city, state].filter(Boolean).join(", ");
//         // bbox = minLon,minLat,maxLon,maxLat (a box around Nigeria)
//         const res = await fetch(
//           `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=8&bbox=2.6,4.2,14.7,13.9`,
//           { signal: ctrl.signal },
//         );
//         if (!res.ok) throw new Error("Search failed");
//         const data = await res.json();

//         const items = (data.features || [])
//           .filter((f) => f.properties?.countrycode === "NG")
//           .map((f) => {
//             const p = f.properties;
//             const street = [p.housenumber, p.street].filter(Boolean).join(" ");
//             const address =
//               [
//                 p.name && p.name !== p.street ? p.name : null,
//                 street,
//                 p.district,
//               ]
//                 .filter(Boolean)
//                 .join(", ") ||
//               p.name ||
//               "";
//             const label = [
//               ...new Set([address, p.city, p.state].filter(Boolean)),
//             ].join(", ");
//             return {
//               label,
//               address,
//               state: matchState(p.state)?.name || p.state || "",
//               city: p.city || p.county || p.district || "",
//             };
//           })
//           .filter((i) => i.address)
//           .slice(0, 6);

//         setSuggestions(items);
//       } catch (err) {
//         if (err.name !== "AbortError") setSuggestions([]);
//       } finally {
//         if (!ctrl.signal.aborted) setSearching(false);
//       }
//     }, 350);
//   };

//   const pickSuggestion = (s) => {
//     setForm((p) => ({
//       ...p,
//       address: s.address,
//       state: s.state || p.state,
//       city: s.city || p.city,
//     }));
//     setErrors((p) => ({
//       ...p,
//       address: undefined,
//       state: undefined,
//       city: undefined,
//     }));
//     setSuggestions([]);
//     setShowSuggestions(false);
//   };

//   /* ── Handlers ── */
//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     const updated = { ...form, [name]: value };

//     // A new state means the old city no longer applies
//     if (name === "state") {
//       updated.city = "";
//       setErrors((p) => ({ ...p, city: undefined }));
//       setTouched((p) => ({ ...p, city: false }));
//     }

//     if (name === "address") {
//       searchAddress(value, updated.city, updated.state);
//       setShowSuggestions(true);
//     }

//     setForm(updated);
//     if (touched[name]) {
//       const v = validate(updated);
//       setErrors((p) => ({ ...p, [name]: v[name] }));
//     }
//   };

//   const handleBlur = (e) => {
//     const { name } = e.target;
//     if (name === "address") setShowSuggestions(false);
//     setTouched((p) => ({ ...p, [name]: true }));
//     const v = validate(form);
//     setErrors((p) => ({ ...p, [name]: v[name] }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const allTouched = Object.keys(form).reduce(
//       (a, k) => ({ ...a, [k]: true }),
//       {},
//     );
//     setTouched(allTouched);
//     const v = validate(form);
//     if (Object.keys(v).length) {
//       setErrors(v);
//       toast.error("Please fix the errors before submitting.");
//       return;
//     }

//     setLoading(true);
//     try {
//       const res = await api.post("/auth/signup", {
//         firstName: form.firstName,
//         lastName: form.lastName,
//         email: form.email,
//         phoneNumber: form.phoneNumber,
//         password: form.password,
//         role, // "customer" or "provider"
//         address: form.address,
//         state: form.state,
//         city: form.city,
//       });

//       const token = res.data?.token;
//       const user = res.data?.user;
//       const userId =
//         user?.id ||
//         user?.userId ||
//         user?._id ||
//         res.data?.id ||
//         res.data?.userId ||
//         null;
//       const email = user?.email || res.data?.email || form.email;

//       if (token) localStorage.setItem("token", token);
//       if (email) localStorage.setItem("email", email);
//       else {
//         toast.error("Signup response missing email.");
//         return;
//       }
//       if (userId) localStorage.setItem("userId", String(userId));
//       else {
//         toast.error("Signup response missing user ID.");
//         return;
//       }

//       // Store role so VerifyEmail knows where to redirect after OTP
//       // customer → /login   |   provider → /booking/1
//       localStorage.setItem("role", role);

//       toast.success("Account created! Please verify your email.", {
//         autoClose: 1800,
//       });
//       setTimeout(() => navigate("/verify"), 1900);
//     } catch (err) {
//       const msg =
//         err.response?.data?.message ||
//         err.response?.data?.error ||
//         "Signup failed. Please try again.";
//       toast.error(msg);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const inputClass = (name) =>
//     `w-full px-3 py-3 sm:py-2.5 border rounded-lg text-base sm:text-sm text-gray-900 bg-white outline-none transition-all duration-200
//      focus:border-blue-700 focus:ring-2 focus:ring-blue-700/10
//      ${touched[name] && errors[name] ? "border-red-300 bg-red-50/50" : "border-gray-300"}`;

//   return (
//     <>
//       <style>{STYLES}</style>
//       <ToastContainer position="top-center" />

//       <div className="flex items-start sm:items-center justify-center min-h-[100dvh] p-0 sm:p-6 bg-gradient-to-br from-gray-100 via-white to-blue-50">
//         <div className="su-card flex flex-col md:flex-row w-full max-w-[1100px] min-h-[100dvh] sm:min-h-0 bg-white rounded-none sm:rounded-2xl overflow-hidden shadow-none sm:shadow-[0_20px_60px_rgba(0,0,0,0.12)]">
//           {/* ── Image ── */}
//           <div className="relative w-full md:w-[45%] h-64 sm:h-80 md:h-auto shrink-0 overflow-hidden">
//             <img
//               src={prof}
//               alt="Profile"
//               className="su-img object-cover object-top w-full h-full md:object-center"
//             />
//             <div className="absolute inset-0 bg-gradient-to-t from-blue-950/80 via-blue-900/30 to-transparent" />
//             <div className="su-fade absolute left-0 right-0 bottom-0 p-5 sm:p-6 md:p-8 text-white">
//               <p className="text-lg font-bold leading-tight sm:text-xl md:text-2xl">
//                 Auto repair, made simple.
//               </p>
//               <p className="mt-1 text-xs sm:text-sm text-white/80">
//                 Book trusted mechanics or grow your repair business.
//               </p>
//             </div>
//           </div>

//           {/* ── Form ── */}
//           <div className="flex flex-col flex-1 min-w-0 px-5 py-6 pb-8 sm:px-8 sm:py-8 md:p-10 md:max-h-[92vh] md:overflow-y-auto">
//             <h1 className="su-up text-2xl md:text-[1.6rem] font-bold text-gray-800 mb-1">
//               Create Account
//             </h1>
//             <p
//               className="mb-5 text-sm text-gray-500 su-up"
//               style={{ animationDelay: ".08s" }}
//             >
//               Join the leading auto repair marketplace today.
//             </p>

//             {/* ── Role Tab Switcher ── */}
//             <div
//               className="flex gap-1 p-1 mb-6 bg-gray-100 rounded-lg su-up"
//               style={{ animationDelay: ".12s" }}
//             >
//               {ROLES.map((r) => (
//                 <button
//                   key={r.value}
//                   type="button"
//                   onClick={() => setRole(r.value)}
//                   className={`flex-1 flex items-center justify-center py-3 sm:py-2.5 px-2 sm:px-3 rounded-md text-[13px] sm:text-sm font-semibold transition-all duration-200 active:scale-[0.97] ${
//                     role === r.value
//                       ? "bg-blue-800 text-white shadow-sm"
//                       : "text-gray-500 hover:text-gray-700 hover:bg-gray-200"
//                   }`}
//                 >
//                   <span className="sm:hidden">{r.short}</span>
//                   <span className="hidden sm:inline">{r.label}</span>
//                 </button>
//               ))}
//             </div>

//             <form
//               onSubmit={handleSubmit}
//               noValidate
//               className="su-stagger flex flex-col gap-3.5"
//             >
//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
//                 <Field
//                   label="First Name"
//                   error={touched.firstName && errors.firstName}
//                 >
//                   <input
//                     type="text"
//                     name="firstName"
//                     placeholder="First name"
//                     value={form.firstName}
//                     onChange={handleChange}
//                     onBlur={handleBlur}
//                     className={inputClass("firstName")}
//                   />
//                 </Field>
//                 <Field
//                   label="Last Name"
//                   error={touched.lastName && errors.lastName}
//                 >
//                   <input
//                     type="text"
//                     name="lastName"
//                     placeholder="Last name"
//                     value={form.lastName}
//                     onChange={handleChange}
//                     onBlur={handleBlur}
//                     className={inputClass("lastName")}
//                   />
//                 </Field>
//               </div>

//               <Field label="Email" error={touched.email && errors.email}>
//                 <input
//                   type="email"
//                   name="email"
//                   placeholder="Enter your email"
//                   value={form.email}
//                   onChange={handleChange}
//                   onBlur={handleBlur}
//                   className={inputClass("email")}
//                 />
//               </Field>

//               <Field
//                 label="Phone Number"
//                 error={touched.phoneNumber && errors.phoneNumber}
//                 hint="Include country code e.g. +234..."
//               >
//                 <input
//                   type="tel"
//                   name="phoneNumber"
//                   placeholder="+2347032090989"
//                   value={form.phoneNumber}
//                   onChange={handleChange}
//                   onBlur={handleBlur}
//                   className={inputClass("phoneNumber")}
//                 />
//               </Field>

//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
//                 <Field
//                   label="Password"
//                   error={touched.password && errors.password}
//                 >
//                   <div className="relative">
//                     <input
//                       type={showPw ? "text" : "password"}
//                       name="password"
//                       placeholder="Enter password"
//                       value={form.password}
//                       onChange={handleChange}
//                       onBlur={handleBlur}
//                       className={`${inputClass("password")} pr-10`}
//                     />
//                     <button
//                       type="button"
//                       onClick={() => setShowPw(!showPw)}
//                       className="absolute text-gray-400 -translate-y-1/2 right-3 top-1/2 hover:text-gray-600 transition-colors"
//                     >
//                       {showPw ? <FiEyeOff size={15} /> : <FiEye size={15} />}
//                     </button>
//                   </div>
//                   {form.password && (
//                     <div className="mt-1.5">
//                       <div className="flex gap-1">
//                         {[1, 2, 3, 4].map((i) => (
//                           <div
//                             key={i}
//                             className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
//                               i <= strength.level
//                                 ? strength.color
//                                 : "bg-gray-200"
//                             }`}
//                           />
//                         ))}
//                       </div>
//                       <span
//                         className={`text-[10px] font-semibold mt-0.5 block ${
//                           strength.level === 1
//                             ? "text-red-500"
//                             : strength.level === 2
//                               ? "text-amber-500"
//                               : strength.level === 3
//                                 ? "text-blue-500"
//                                 : "text-emerald-500"
//                         }`}
//                       >
//                         {strength.label}
//                       </span>
//                     </div>
//                   )}
//                 </Field>

//                 <Field
//                   label="Confirm Password"
//                   error={touched.confirmPassword && errors.confirmPassword}
//                 >
//                   <div className="relative">
//                     <input
//                       type={showCpw ? "text" : "password"}
//                       name="confirmPassword"
//                       placeholder="Confirm password"
//                       value={form.confirmPassword}
//                       onChange={handleChange}
//                       onBlur={handleBlur}
//                       className={`${inputClass("confirmPassword")} pr-10`}
//                     />
//                     <button
//                       type="button"
//                       onClick={() => setShowCpw(!showCpw)}
//                       className="absolute text-gray-400 -translate-y-1/2 right-3 top-1/2 hover:text-gray-600 transition-colors"
//                     >
//                       {showCpw ? <FiEyeOff size={15} /> : <FiEye size={15} />}
//                     </button>
//                   </div>
//                 </Field>
//               </div>

//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
//                 <Field label="State" error={touched.state && errors.state}>
//                   <div className="relative">
//                     <input
//                       ref={stateInputRef}
//                       type="text"
//                       name="state"
//                       list="state-list"
//                       autoComplete="off"
//                       placeholder="Type or select state"
//                       value={form.state}
//                       onChange={handleChange}
//                       onBlur={handleBlur}
//                       className={`${inputClass("state")} pr-10`}
//                     />
//                     <button
//                       type="button"
//                       tabIndex={-1}
//                       aria-label="Show states"
//                       onMouseDown={(e) => e.preventDefault()}
//                       onClick={() => openList(stateInputRef)}
//                       className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 transition-colors hover:text-blue-800"
//                     >
//                       <FiChevronDown size={16} strokeWidth={2.5} />
//                     </button>
//                   </div>
//                   <datalist id="state-list">
//                     {NG_STATES.map((s) => (
//                       <option key={s.isoCode} value={s.name} />
//                     ))}
//                   </datalist>
//                 </Field>

//                 <Field label="City" error={touched.city && errors.city}>
//                   <div className="relative">
//                     <input
//                       ref={cityInputRef}
//                       type="text"
//                       name="city"
//                       list="city-list"
//                       autoComplete="off"
//                       placeholder={
//                         selectedState
//                           ? "Type or select city"
//                           : "Choose a state first"
//                       }
//                       value={form.city}
//                       onChange={handleChange}
//                       onBlur={handleBlur}
//                       className={`${inputClass("city")} pr-10`}
//                     />
//                     <button
//                       type="button"
//                       tabIndex={-1}
//                       aria-label="Show cities"
//                       onMouseDown={(e) => e.preventDefault()}
//                       onClick={() => openList(cityInputRef)}
//                       className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 transition-colors hover:text-blue-800"
//                     >
//                       <FiChevronDown size={16} strokeWidth={2.5} />
//                     </button>
//                   </div>
//                   <datalist id="city-list">
//                     {cities.map((c, i) => (
//                       <option key={`${c.name}-${i}`} value={c.name} />
//                     ))}
//                   </datalist>
//                 </Field>
//               </div>

//               {/* relative z-30: keeps the suggestion list above the submit button */}
//               <Field
//                 label="Address"
//                 error={touched.address && errors.address}
//                 className="relative z-30"
//               >
//                 <div className="relative">
//                   <input
//                     type="text"
//                     name="address"
//                     autoComplete="off"
//                     placeholder="Start typing your street or area"
//                     value={form.address}
//                     onChange={handleChange}
//                     onBlur={handleBlur}
//                     onFocus={() =>
//                       suggestions.length > 0 && setShowSuggestions(true)
//                     }
//                     className={inputClass("address")}
//                   />

//                   {showSuggestions && (searching || suggestions.length > 0) && (
//                     <ul className="su-pop absolute left-0 right-0 z-20 mt-1 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg max-h-56 overscroll-contain">
//                       {searching && suggestions.length === 0 && (
//                         <li className="px-3 py-2 text-xs text-gray-400">
//                           Searching...
//                         </li>
//                       )}
//                       {suggestions.map((s, i) => (
//                         <li
//                           key={`${s.label}-${i}`}
//                           // onMouseDown fires before the input's blur,
//                           // so the click is not lost
//                           onMouseDown={(e) => {
//                             e.preventDefault();
//                             pickSuggestion(s);
//                           }}
//                           className="px-3 py-3 sm:py-2 text-sm text-gray-700 transition-colors cursor-pointer hover:bg-blue-50 active:bg-blue-100"
//                         >
//                           {s.label}
//                         </li>
//                       ))}
//                     </ul>
//                   )}
//                 </div>

//                 <span className="text-[10px] text-gray-400">
//                   Address data © OpenStreetMap contributors
//                 </span>
//               </Field>

//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="flex items-center justify-center w-full gap-2 py-3.5 sm:py-3 mt-1 text-sm font-semibold text-white transition-all duration-200 bg-blue-800 rounded-lg shadow-sm hover:bg-blue-900 hover:shadow-md active:scale-[0.98] disabled:opacity-55 disabled:cursor-not-allowed"
//               >
//                 {loading ? (
//                   <>
//                     <LoadingSpinner /> Creating Account...
//                   </>
//                 ) : (
//                   "Create Account"
//                 )}
//               </button>
//             </form>

//             <div
//               className="flex items-center gap-3 my-4 su-up"
//               style={{ animationDelay: ".65s" }}
//             >
//               <hr className="flex-1 border-gray-200" />
//               <span className="text-xs text-gray-400">OR</span>
//               <hr className="flex-1 border-gray-200" />
//             </div>

//             <a
//               href="https://accounts.google.com/"
//               style={{ animationDelay: ".72s" }}
//               className="su-up flex items-center justify-center gap-2 w-full py-3 sm:py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 active:scale-[0.98] transition-all duration-200"
//             >
//               <FcGoogle size={22} />
//               Sign in with Google
//             </a>

//             <p
//               className="mt-5 text-sm text-center text-gray-500 su-up"
//               style={{ animationDelay: ".8s" }}
//             >
//               Already have an account?{" "}
//               <Link
//                 to="/login"
//                 className="inline-flex items-center gap-1 font-bold text-blue-800 hover:underline"
//               >
//                 Sign In <HiArrowRight className="text-xs" />
//               </Link>
//             </p>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default SignupPage;

import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiArrowRight } from "react-icons/hi";
import { FcGoogle } from "react-icons/fc";
import { FiEye, FiEyeOff, FiChevronDown } from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { State, City } from "country-state-city";
import prof from "../../public/images/prof.png";
import api from "../api/axios";

/* ─── Nigerian states (local data, no API) ───────────────────────────────── */
const NG_STATES = State.getStatesOfCountry("NG");

/* Match a state name from OpenStreetMap/Photon to our local list */
const matchState = (raw = "") =>
  /federal capital/i.test(raw)
    ? NG_STATES.find((s) => s.isoCode === "FC")
    : NG_STATES.find(
        (s) =>
          s.name.toLowerCase() === raw.replace(/ state$/i, "").toLowerCase(),
      );

/* ─── Animations (plain CSS, no Tailwind config needed) ──────────────────── */
const STYLES = `
@keyframes su-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes su-fade{from{opacity:0}to{opacity:1}}
@keyframes su-pop{from{opacity:0;transform:translateY(-6px) scale(.98)}to{opacity:1;transform:none}}
@keyframes su-zoom{from{transform:scale(1.1)}to{transform:scale(1)}}
@keyframes su-card{from{opacity:0;transform:translateY(24px) scale(.985)}to{opacity:1;transform:none}}
.su-card{animation:su-card .6s cubic-bezier(.22,1,.36,1) both}
.su-img{animation:su-zoom 1.8s cubic-bezier(.22,1,.36,1) both}
.su-fade{animation:su-fade .9s ease both .3s}
.su-up{animation:su-up .55s cubic-bezier(.22,1,.36,1) both}
.su-pop{animation:su-pop .18s ease-out both}
.su-stagger>*{animation:su-up .5s cubic-bezier(.22,1,.36,1) both}
.su-stagger>*:nth-child(1){animation-delay:.15s}
.su-stagger>*:nth-child(2){animation-delay:.22s}
.su-stagger>*:nth-child(3){animation-delay:.29s}
.su-stagger>*:nth-child(4){animation-delay:.36s}
.su-stagger>*:nth-child(5){animation-delay:.43s}
.su-stagger>*:nth-child(6){animation-delay:.50s}
.su-stagger>*:nth-child(7){animation-delay:.57s}
/* slim, modern scrollbar for the form panel on desktop */
.su-scroll{scrollbar-width:thin;scrollbar-color:#cbd5e1 transparent;scroll-behavior:smooth;overscroll-behavior:contain}
.su-scroll::-webkit-scrollbar{width:6px}
.su-scroll::-webkit-scrollbar-track{background:transparent;margin:12px 0}
.su-scroll::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:999px}
.su-scroll::-webkit-scrollbar-thumb:hover{background:#94a3b8}
/* hide the browser's default dropdown arrow on State and City */
input[list]::-webkit-calendar-picker-indicator{display:none!important;opacity:0}
input[list]::-webkit-list-button{display:none!important}
@media (prefers-reduced-motion:reduce){
  .su-card,.su-img,.su-fade,.su-up,.su-pop,.su-stagger>*{animation:none!important}
}
`;

/* ─── Validation ─────────────────────────────────────────────────────────── */
const validate = (form) => {
  const errors = {};
  if (!form.firstName.trim()) errors.firstName = "First name is required";
  else if (form.firstName.trim().length < 2)
    errors.firstName = "At least 2 characters";

  if (!form.lastName.trim()) errors.lastName = "Last name is required";
  else if (form.lastName.trim().length < 2)
    errors.lastName = "At least 2 characters";

  if (!form.email.trim()) errors.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
    errors.email = "Enter a valid email address";

  if (!form.phoneNumber.trim()) {
    errors.phoneNumber = "Phone number is required";
  } else if (form.phoneNumber.replace(/\D/g, "").length < 10) {
    errors.phoneNumber = "Phone number must be at least 10 digits";
  }

  if (!form.password) errors.password = "Password is required";
  else if (form.password.length < 8) errors.password = "At least 8 characters";
  else if (!/[A-Z]/.test(form.password))
    errors.password = "Include one uppercase letter";
  else if (!/[0-9]/.test(form.password))
    errors.password = "Include at least one number";

  if (!form.confirmPassword)
    errors.confirmPassword = "Please confirm your password";
  else if (form.password !== form.confirmPassword)
    errors.confirmPassword = "Passwords do not match";

  if (!form.address.trim()) errors.address = "Address is required";
  if (!form.state.trim()) errors.state = "State is required";
  if (!form.city.trim()) errors.city = "City is required";

  return errors;
};

/* ─── Password Strength ───────────────────────────────────────────────────── */
const getStrength = (pw) => {
  if (!pw) return { level: 0, label: "", color: "bg-gray-200" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { level: 1, label: "Weak", color: "bg-red-500" };
  if (score === 2) return { level: 2, label: "Fair", color: "bg-amber-500" };
  if (score === 3) return { level: 3, label: "Good", color: "bg-blue-500" };
  return { level: 4, label: "Strong", color: "bg-emerald-500" };
};

/* ─── Field ───────────────────────────────────────────────────────────────── */
const Field = ({ label, error, hint, className = "", children }) => (
  <div className={`flex flex-col gap-1 ${className}`}>
    <label className="text-xs font-semibold text-gray-700">{label}</label>
    {children}
    {error ? (
      <span className="flex items-center gap-1 text-xs text-red-500">
        <span>⚠</span> {error}
      </span>
    ) : hint ? (
      <span className="text-xs text-gray-400">{hint}</span>
    ) : null}
  </div>
);

/* ─── Spinner ─────────────────────────────────────────────────────────────── */
const LoadingSpinner = () => (
  <svg
    className="animate-spin"
    style={{ width: 16, height: 16 }}
    viewBox="0 0 24 24"
    fill="none"
  >
    <circle
      style={{ opacity: 0.25 }}
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    />
    <path
      style={{ opacity: 0.75 }}
      fill="currentColor"
      d="M4 12a8 8 0 018-8v8z"
    />
  </svg>
);

/* ─── Role tabs config ────────────────────────────────────────────────────── */
const ROLES = [
  { value: "customer", label: "Customer", short: "Customer" },
  {
    value: "provider",
    label: "Become a Service Provider",
    short: "Service Provider",
  },
];

/* ─── Main ────────────────────────────────────────────────────────────────── */
const SignupPage = () => {
  const navigate = useNavigate();

  // role: "customer" | "provider"  — maps directly to what backend expects
  const [role, setRole] = useState("customer");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [showCpw, setShowCpw] = useState(false);

  // Address autocomplete
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searching, setSearching] = useState(false);
  const debounceRef = useRef(null);
  const abortRef = useRef(null);

  // Clicking the chevron opens the State / City list
  const stateInputRef = useRef(null);
  const cityInputRef = useRef(null);
  const openList = (ref) => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    try {
      el.showPicker?.();
    } catch {
      /* older browsers: the list opens when the user types */
    }
  };

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
    address: "",
    state: "",
    city: "",
  });

  // Clean up timers and in-flight requests when leaving the page
  useEffect(() => {
    return () => {
      clearTimeout(debounceRef.current);
      abortRef.current?.abort();
    };
  }, []);

  const strength = getStrength(form.password);

  // Cities depend on the chosen state
  const selectedState = NG_STATES.find(
    (s) => s.name.toLowerCase() === form.state.trim().toLowerCase(),
  );
  const cities = selectedState
    ? City.getCitiesOfState("NG", selectedState.isoCode)
    : [];

  /* ── Address search (Photon, OpenStreetMap data, no API key) ── */
  const searchAddress = (text, city, state) => {
    clearTimeout(debounceRef.current);

    if (text.trim().length < 3) {
      abortRef.current?.abort();
      setSuggestions([]);
      setSearching(false);
      return;
    }

    // Wait 350ms after the user stops typing
    debounceRef.current = setTimeout(async () => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setSearching(true);

      try {
        // City and state narrow the results, since street names repeat
        const q = [text, city, state].filter(Boolean).join(", ");
        // bbox = minLon,minLat,maxLon,maxLat (a box around Nigeria)
        const res = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=8&bbox=2.6,4.2,14.7,13.9`,
          { signal: ctrl.signal },
        );
        if (!res.ok) throw new Error("Search failed");
        const data = await res.json();

        const items = (data.features || [])
          .filter((f) => f.properties?.countrycode === "NG")
          .map((f) => {
            const p = f.properties;
            const street = [p.housenumber, p.street].filter(Boolean).join(" ");
            const address =
              [
                p.name && p.name !== p.street ? p.name : null,
                street,
                p.district,
              ]
                .filter(Boolean)
                .join(", ") ||
              p.name ||
              "";
            const label = [
              ...new Set([address, p.city, p.state].filter(Boolean)),
            ].join(", ");
            return {
              label,
              address,
              state: matchState(p.state)?.name || p.state || "",
              city: p.city || p.county || p.district || "",
            };
          })
          .filter((i) => i.address)
          .slice(0, 6);

        setSuggestions(items);
      } catch (err) {
        if (err.name !== "AbortError") setSuggestions([]);
      } finally {
        if (!ctrl.signal.aborted) setSearching(false);
      }
    }, 350);
  };

  const pickSuggestion = (s) => {
    setForm((p) => ({
      ...p,
      address: s.address,
      state: s.state || p.state,
      city: s.city || p.city,
    }));
    setErrors((p) => ({
      ...p,
      address: undefined,
      state: undefined,
      city: undefined,
    }));
    setSuggestions([]);
    setShowSuggestions(false);
  };

  /* ── Handlers ── */
  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...form, [name]: value };

    // A new state means the old city no longer applies
    if (name === "state") {
      updated.city = "";
      setErrors((p) => ({ ...p, city: undefined }));
      setTouched((p) => ({ ...p, city: false }));
    }

    if (name === "address") {
      searchAddress(value, updated.city, updated.state);
      setShowSuggestions(true);
    }

    setForm(updated);
    if (touched[name]) {
      const v = validate(updated);
      setErrors((p) => ({ ...p, [name]: v[name] }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    if (name === "address") setShowSuggestions(false);
    setTouched((p) => ({ ...p, [name]: true }));
    const v = validate(form);
    setErrors((p) => ({ ...p, [name]: v[name] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const allTouched = Object.keys(form).reduce(
      (a, k) => ({ ...a, [k]: true }),
      {},
    );
    setTouched(allTouched);
    const v = validate(form);
    if (Object.keys(v).length) {
      setErrors(v);
      toast.error("Please fix the errors before submitting.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/signup", {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phoneNumber: form.phoneNumber,
        password: form.password,
        role, // "customer" or "provider"
        address: form.address,
        state: form.state,
        city: form.city,
      });

      const token = res.data?.token;
      const user = res.data?.user;
      const userId =
        user?.id ||
        user?.userId ||
        user?._id ||
        res.data?.id ||
        res.data?.userId ||
        null;
      const email = user?.email || res.data?.email || form.email;

      if (token) localStorage.setItem("token", token);
      if (email) localStorage.setItem("email", email);
      else {
        toast.error("Signup response missing email.");
        return;
      }
      if (userId) localStorage.setItem("userId", String(userId));
      else {
        toast.error("Signup response missing user ID.");
        return;
      }

      // Store role so VerifyEmail knows where to redirect after OTP
      // customer → /login   |   provider → /booking/1
      localStorage.setItem("role", role);

      toast.success("Account created! Please verify your email.", {
        autoClose: 1800,
      });
      setTimeout(() => navigate("/verify"), 1900);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Signup failed. Please try again.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (name) =>
    `w-full px-3 py-3 sm:py-2.5 border rounded-lg text-base sm:text-sm text-gray-900 bg-white outline-none transition-all duration-200
     focus:border-blue-700 focus:ring-2 focus:ring-blue-700/10
     ${touched[name] && errors[name] ? "border-red-300 bg-red-50/50" : "border-gray-300"}`;

  return (
    <>
      <style>{STYLES}</style>
      <ToastContainer position="top-center" />

      <div className="flex items-start sm:items-center justify-center min-h-[100dvh] p-0 sm:p-6 bg-gradient-to-br from-gray-100 via-white to-blue-50">
        <div className="su-card flex flex-col md:flex-row w-full max-w-[1100px] min-h-[100dvh] sm:min-h-0 bg-white rounded-none sm:rounded-2xl overflow-hidden shadow-none sm:shadow-[0_20px_60px_rgba(0,0,0,0.12)]">
          {/* ── Image ── */}
          <div className="relative w-full md:w-[45%] h-64 sm:h-80 md:h-auto shrink-0 overflow-hidden">
            <img
              src={prof}
              alt="Profile"
              className="su-img object-cover object-top w-full h-full md:object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-blue-950/80 via-blue-900/30 to-transparent" />
            <div className="su-fade absolute left-0 right-0 bottom-0 p-5 sm:p-6 md:p-8 text-white">
              <p className="text-lg font-bold leading-tight sm:text-xl md:text-2xl">
                Auto repair, made simple.
              </p>
              <p className="mt-1 text-xs sm:text-sm text-white/80">
                Book trusted mechanics or grow your repair business.
              </p>
            </div>
          </div>

          {/* ── Form ── */}
          <div className="su-scroll flex flex-col flex-1 min-w-0 px-5 py-6 pb-8 sm:px-8 sm:py-8 md:p-10 md:max-h-[92vh] md:overflow-y-auto">
            <h1 className="su-up text-2xl md:text-[1.6rem] font-bold text-gray-800 mb-1">
              Create Account
            </h1>
            <p
              className="mb-5 text-sm text-gray-500 su-up"
              style={{ animationDelay: ".08s" }}
            >
              Join the leading auto repair marketplace today.
            </p>

            {/* ── Role Tab Switcher ── */}
            <div
              className="flex gap-1 p-1 mb-6 bg-gray-100 rounded-lg su-up"
              style={{ animationDelay: ".12s" }}
            >
              {ROLES.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRole(r.value)}
                  className={`flex-1 flex items-center justify-center py-3 sm:py-2.5 px-2 sm:px-3 rounded-md text-[13px] sm:text-sm font-semibold transition-all duration-200 active:scale-[0.97] ${
                    role === r.value
                      ? "bg-blue-800 text-white shadow-sm"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  <span className="sm:hidden">{r.short}</span>
                  <span className="hidden sm:inline">{r.label}</span>
                </button>
              ))}
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="su-stagger flex flex-col gap-3.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Field
                  label="First Name"
                  error={touched.firstName && errors.firstName}
                >
                  <input
                    type="text"
                    name="firstName"
                    placeholder="First name"
                    value={form.firstName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={inputClass("firstName")}
                  />
                </Field>
                <Field
                  label="Last Name"
                  error={touched.lastName && errors.lastName}
                >
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Last name"
                    value={form.lastName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={inputClass("lastName")}
                  />
                </Field>
              </div>

              <Field label="Email" error={touched.email && errors.email}>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClass("email")}
                />
              </Field>

              <Field
                label="Phone Number"
                error={touched.phoneNumber && errors.phoneNumber}
                hint="Include country code e.g. +234..."
              >
                <input
                  type="tel"
                  name="phoneNumber"
                  placeholder="+2347032090989"
                  value={form.phoneNumber}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClass("phoneNumber")}
                />
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Field
                  label="Password"
                  error={touched.password && errors.password}
                >
                  <div className="relative">
                    <input
                      type={showPw ? "text" : "password"}
                      name="password"
                      placeholder="Enter password"
                      value={form.password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`${inputClass("password")} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(!showPw)}
                      className="absolute text-gray-400 -translate-y-1/2 right-3 top-1/2 hover:text-gray-600 transition-colors"
                    >
                      {showPw ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                    </button>
                  </div>
                  {form.password && (
                    <div className="mt-1.5">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4].map((i) => (
                          <div
                            key={i}
                            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                              i <= strength.level
                                ? strength.color
                                : "bg-gray-200"
                            }`}
                          />
                        ))}
                      </div>
                      <span
                        className={`text-[10px] font-semibold mt-0.5 block ${
                          strength.level === 1
                            ? "text-red-500"
                            : strength.level === 2
                              ? "text-amber-500"
                              : strength.level === 3
                                ? "text-blue-500"
                                : "text-emerald-500"
                        }`}
                      >
                        {strength.label}
                      </span>
                    </div>
                  )}
                </Field>

                <Field
                  label="Confirm Password"
                  error={touched.confirmPassword && errors.confirmPassword}
                >
                  <div className="relative">
                    <input
                      type={showCpw ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="Confirm password"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`${inputClass("confirmPassword")} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCpw(!showCpw)}
                      className="absolute text-gray-400 -translate-y-1/2 right-3 top-1/2 hover:text-gray-600 transition-colors"
                    >
                      {showCpw ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                    </button>
                  </div>
                </Field>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Field label="State" error={touched.state && errors.state}>
                  <div className="relative">
                    <input
                      ref={stateInputRef}
                      type="text"
                      name="state"
                      list="state-list"
                      autoComplete="off"
                      placeholder="Type or select state"
                      value={form.state}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`${inputClass("state")} pr-10`}
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label="Show states"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => openList(stateInputRef)}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 transition-colors hover:text-blue-800"
                    >
                      <FiChevronDown size={16} strokeWidth={2.5} />
                    </button>
                  </div>
                  <datalist id="state-list">
                    {NG_STATES.map((s) => (
                      <option key={s.isoCode} value={s.name} />
                    ))}
                  </datalist>
                </Field>

                <Field label="City" error={touched.city && errors.city}>
                  <div className="relative">
                    <input
                      ref={cityInputRef}
                      type="text"
                      name="city"
                      list="city-list"
                      autoComplete="off"
                      placeholder={
                        selectedState
                          ? "Type or select city"
                          : "Choose a state first"
                      }
                      value={form.city}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`${inputClass("city")} pr-10`}
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label="Show cities"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => openList(cityInputRef)}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 transition-colors hover:text-blue-800"
                    >
                      <FiChevronDown size={16} strokeWidth={2.5} />
                    </button>
                  </div>
                  <datalist id="city-list">
                    {cities.map((c, i) => (
                      <option key={`${c.name}-${i}`} value={c.name} />
                    ))}
                  </datalist>
                </Field>
              </div>

              {/* relative z-30: keeps the suggestion list above the submit button */}
              <Field
                label="Address"
                error={touched.address && errors.address}
                className="relative z-30"
              >
                <div className="relative">
                  <input
                    type="text"
                    name="address"
                    autoComplete="off"
                    placeholder="Start typing your street or area"
                    value={form.address}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    onFocus={() =>
                      suggestions.length > 0 && setShowSuggestions(true)
                    }
                    className={inputClass("address")}
                  />

                  {showSuggestions && (searching || suggestions.length > 0) && (
                    <ul className="su-pop absolute left-0 right-0 z-20 mt-1 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg max-h-56 overscroll-contain">
                      {searching && suggestions.length === 0 && (
                        <li className="px-3 py-2 text-xs text-gray-400">
                          Searching...
                        </li>
                      )}
                      {suggestions.map((s, i) => (
                        <li
                          key={`${s.label}-${i}`}
                          // onMouseDown fires before the input's blur,
                          // so the click is not lost
                          onMouseDown={(e) => {
                            e.preventDefault();
                            pickSuggestion(s);
                          }}
                          className="px-3 py-3 sm:py-2 text-sm text-gray-700 transition-colors cursor-pointer hover:bg-blue-50 active:bg-blue-100"
                        >
                          {s.label}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <span className="text-[10px] text-gray-400">
                  Address data © OpenStreetMap contributors
                </span>
              </Field>

              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center w-full gap-2 py-3.5 sm:py-3 mt-1 text-sm font-semibold text-white transition-all duration-200 bg-blue-800 rounded-lg shadow-sm hover:bg-blue-900 hover:shadow-md active:scale-[0.98] disabled:opacity-55 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <LoadingSpinner /> Creating Account...
                  </>
                ) : (
                  "Create Account"
                )}
              </button>
            </form>

            <div
              className="flex items-center gap-3 my-4 su-up"
              style={{ animationDelay: ".65s" }}
            >
              <hr className="flex-1 border-gray-200" />
              <span className="text-xs text-gray-400">OR</span>
              <hr className="flex-1 border-gray-200" />
            </div>

            <a
              href="https://accounts.google.com/"
              style={{ animationDelay: ".72s" }}
              className="su-up flex items-center justify-center gap-2 w-full py-3 sm:py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 active:scale-[0.98] transition-all duration-200"
            >
              <FcGoogle size={22} />
              Sign in with Google
            </a>

            <p
              className="mt-5 text-sm text-center text-gray-500 su-up"
              style={{ animationDelay: ".8s" }}
            >
              Already have an account?{" "}
              <Link
                to="/login"
                className="inline-flex items-center gap-1 font-bold text-blue-800 hover:underline"
              >
                Sign In <HiArrowRight className="text-xs" />
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default SignupPage;
