"use client";
import { useMemo, useState } from "react";
import locations from "@/data/bangladesh-locations.json";

// Dhaka Metropolitan Police stations are not part of the standard upazila/union dataset.
const dhakaThanas = [
  ["Adabor","আদাবর"],["Airport","বিমানবন্দর"],["Badda","বাড্ডা"],["Banani","বনানী"],["Bangshal","বংশাল"],
  ["Bhashantek","ভাষানটেক"],["Cantonment","ক্যান্টনমেন্ট"],["Chackbazar","চকবাজার"],["Darus-Salam","দারুসসালাম"],
  ["Dakshinkhan","দক্ষিণখান"],["Demra","ডেমরা"],["Dhanmondi","ধানমন্ডি"],["Gandaria","গেন্ডারিয়া"],["Gulshan","গুলশান"],
  ["Hazaribag","হাজারীবাগ"],["Jatrabari","যাত্রাবাড়ী"],["Kadamtoli","কদমতলী"],["Kafrul","কাফরুল"],
  ["Kalabagan","কলাবাগান"],["Kamrangirchar","কামরাঙ্গীরচর"],["Khilgaon","খিলগাঁও"],["Khilkhet","খিলক্ষেত"],
  ["Kotwali","কোতোয়ালি"],["Lalbagh","লালবাগ"],["Mirpur Model","মিরপুর মডেল"],["Mohammadpur","মোহাম্মদপুর"],
  ["Motijheel","মতিঝিল"],["Mugda","মুগদা"],["New Market","নিউ মার্কেট"],["Pallabi","পল্লবী"],
  ["Paltan Model","পল্টন মডেল"],["Ramna Model","রমনা মডেল"],["Rampura","রামপুরা"],["Rupnagar","রূপনগর"],
  ["Sabujbag","সবুজবাগ"],["Shah Ali","শাহ আলী"],["Shahbag","শাহবাগ"],["Sher-e-Bangla Nagar","শেরেবাংলা নগর"],
  ["Shyampur","শ্যামপুর"],["Sutrapur","সূত্রাপুর"],["Shahjahanpur","শাহজাহানপুর"],["Tejgaon","তেজগাঁও"],
  ["Tejgaon Industrial Area","তেজগাঁও শিল্পাঞ্চল"],["Turag","তুরাগ"],["Uttara Model","উত্তরা মডেল"],
  ["Uttarkhan","উত্তরখান"],["Uttara West","উত্তরা পশ্চিম"],["Vatara","ভাটারা"],["Wari","ওয়ারী"],
].map(([name, bn]) => ({ id: "dmp-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, bn, isThana: true }));

function SearchPicker({ label, placeholder, value, options, onSelect, disabled = false, required = false, emptyText = "মিল পাওয়া যায়নি" }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const selected = options.find(option => option.value === value);
  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) return options.slice(0, 80);
    return options.filter(option => (option.label + " " + (option.alt || "")).toLocaleLowerCase().includes(q)).slice(0, 80);
  }, [options, query]);
  return <label className="form-control relative">
    <span className="label-text mb-1">{label}{required ? " *" : ""}</span>
    <input
      className="block min-h-12 w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-3 text-base text-slate-900 shadow-sm outline-none placeholder:text-slate-500 focus:border-violet-600 focus:ring-2 focus:ring-violet-200 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
      value={open ? query : (selected?.label || value || "")}
      placeholder={disabled ? "আগে জেলা নির্বাচন করুন" : placeholder}
      disabled={disabled}
      required={required && !value}
      autoComplete="off"
      onFocus={() => { setQuery(""); setOpen(true); }}
      onChange={event => { setQuery(event.target.value); setOpen(true); }}
      onBlur={() => { setOpen(false); setQuery(""); }}
      aria-label={label}
      aria-expanded={open}
    />
    {open && !disabled && <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-64 overflow-y-auto rounded-xl border border-slate-300 bg-white p-1 text-slate-900 shadow-xl">
      {filtered.length ? filtered.map(option => <button
        type="button"
        key={option.value}
        className="block min-h-11 w-full rounded-lg px-3 py-3 text-left text-sm text-slate-900 hover:bg-violet-50 focus:bg-violet-50"
        onMouseDown={event => event.preventDefault()} onTouchStart={event => event.preventDefault()}
        onClick={() => { onSelect(option); setQuery(""); setOpen(false); }}
      >{option.label}{option.alt ? <span className="ml-2 text-xs text-base-content/50">{option.alt}</span> : null}</button>) : <p className="px-3 py-3 text-sm text-base-content/60">{emptyText}</p>}
    </div>}
    {!open && value && <button type="button" className="mt-1 self-start text-xs text-primary underline" onClick={() => { onSelect(null); setQuery(""); }}>পরিবর্তন করুন</button>}
  </label>;
}

export default function BangladeshLocationFields({ districts = [], value = {}, onChange, required = true, className = "" }) {
  const selectedDistrict = districts.find(d => d.id === value.district_id);
  const districtAliases = { "নড়াইল": "Narail", "নোয়াখালী": "Noakhali", "পঞ্চগড়": "Panchagarh", "ব্রাহ্মণবাড়িয়া": "Brahmanbaria", "রাঙামাটি": "Rangamati", "শরীয়তপুর": "Shariatpur" };
  const geoDistrict = locations.districts.find(d => d.bn === selectedDistrict?.district_name || d.name === districtAliases[selectedDistrict?.district_name] || d.name.toLowerCase() === selectedDistrict?.district_name?.toLowerCase());
  const officialUpazilas = geoDistrict ? locations.upazilas.filter(x => x.districtId === geoDistrict.id) : [];
  const isDhaka = geoDistrict?.name === "Dhaka";
  const upazilaOptions = [...officialUpazilas.map(x => ({ ...x, value: x.bn, label: x.bn, alt: x.name })), ...(isDhaka ? dhakaThanas.map(x => ({ ...x, value: x.bn, label: x.bn, alt: x.name })) : [])];
  const selectedUpazila = upazilaOptions.find(x => x.value === value.upazila || x.name === value.upazila);
  const unions = selectedUpazila && !selectedUpazila.isThana ? locations.unions.filter(x => x.upazilaId === selectedUpazila.id) : [];
  const districtOptions = districts.map(d => ({ value: d.id, label: d.district_name, alt: locations.districts.find(x => x.bn === d.district_name)?.name || "" }));
  const unionOptions = unions.map(x => ({ value: x.bn, label: x.bn, alt: x.name }));
  const set = (key, val) => onChange({ ...value, [key]: val, ...(key === "district_id" ? { upazila: "", union_name: "" } : {}), ...(key === "upazila" ? { union_name: "" } : {}) });
  return <div className={`grid gap-4 ${className}`}>
    <SearchPicker label="জেলা" placeholder="জেলার নাম লিখে খুঁজুন..." value={value.district_id || ""} options={districtOptions} required={required} onSelect={option => set("district_id", option?.value || "")} />
    <SearchPicker label={isDhaka ? "উপজেলা / ঢাকা মহানগর থানা" : "উপজেলা"} placeholder="উপজেলা বা থানার নাম লিখে খুঁজুন..." value={value.upazila || ""} options={upazilaOptions} required={required} disabled={!geoDistrict} onSelect={option => set("upazila", option?.value || "")} />
    {selectedUpazila?.isThana
      ? <label className="form-control"><span className="label-text mb-1">ওয়ার্ড / এলাকা (ঐচ্ছিক)</span><input className="input input-bordered" value={value.union_name || ""} onChange={e => set("union_name", e.target.value)} maxLength={120} placeholder="যেমন: মোহাম্মদপুর, বসিলা, আদাবর"/></label>
      : <SearchPicker label="ইউনিয়ন / ওয়ার্ড (ঐচ্ছিক)" placeholder="ইউনিয়ন বা ওয়ার্ড লিখে খুঁজুন..." value={value.union_name || ""} options={unionOptions} disabled={!selectedUpazila} onSelect={option => set("union_name", option?.value || "")} />}
    <label className="form-control"><span className="label-text mb-1">গ্রাম / মহল্লা / এলাকা (ঐচ্ছিক)</span><input className="input input-bordered" value={value.village || ""} onChange={e => set("village", e.target.value)} maxLength={150} placeholder="নিজের গ্রাম, মহল্লা বা এলাকার নাম লিখুন"/></label>
    <p className="text-xs text-base-content/55">জেলা, উপজেলা, ইউনিয়ন বা ঢাকা মহানগর থানা—নাম লিখে সার্চ করে নির্বাচন করুন। তালিকায় না পেলে নিচের এলাকা ঘরে লিখতে পারবেন।</p>
  </div>;
}
