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
      onBlur={() => { window.setTimeout(() => { setOpen(false); setQuery(""); }, 180); }}
      aria-label={label}
      aria-expanded={open}
    />
    {open && !disabled && <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-64 overflow-y-auto rounded-xl border border-slate-300 bg-white p-1 text-slate-900 shadow-xl">
      {filtered.length ? filtered.map(option => <button
        type="button"
        key={option.value}
        className="block min-h-11 w-full rounded-lg px-3 py-3 text-left text-sm text-slate-900 hover:bg-violet-50 focus:bg-violet-50"
        onMouseDown={event => event.preventDefault()}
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

  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");
  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationMessage("এই ব্রাউজারে GPS সুবিধা নেই। এলাকা হাতে নির্বাচন করুন।");
      return;
    }
    setLocating(true);
    setLocationMessage("আপনার অনুমতি নিয়ে বর্তমান অবস্থান খোঁজা হচ্ছে...");
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(coords.latitude)}&lon=${encodeURIComponent(coords.longitude)}&accept-language=bn`;
        const response = await fetch(url, { headers: { Accept: "application/json" } });
        if (!response.ok) throw new Error("Reverse lookup failed");
        const result = await response.json();
        const address = result.address || {};
        const normalize = text => String(text || "").toLocaleLowerCase().replace(/\\s*(district|zila|জেলা)\\s*$/i, "").replace(/[।.]/g, "").trim();
        const districtCandidates = [address.state_district, address.county, address.district, address.city];
        const matchedDistrict = districts.find(d => {
          const local = locations.districts.find(x => x.bn === d.district_name || x.name === districtAliases[d.district_name]);
          return districtCandidates.some(candidate => {
            const c = normalize(candidate);
            return c && (c === normalize(d.district_name) || c === normalize(local?.name) || c === normalize(local?.bn));
          });
        });
        const next = { ...value };
        if (matchedDistrict) {
          next.district_id = matchedDistrict.id;
          next.upazila = "";
          next.union_name = "";
          const geo = locations.districts.find(d => d.bn === matchedDistrict.district_name || d.name === districtAliases[matchedDistrict.district_name] || normalize(d.name) === normalize(matchedDistrict.district_name));
          const isDhakaDistrict = geo?.name === "Dhaka";
          const areaCandidates = [address.suburb, address.neighbourhood, address.city_district, address.borough, address.residential, address.quarter];
          if (isDhakaDistrict) {
            const thana = dhakaThanas.find(t => areaCandidates.some(candidate => {
              const c = normalize(candidate);
              return c && (c === normalize(t.name) || c === normalize(t.bn) || c.includes(normalize(t.name)) || normalize(t.name).includes(c));
            }));
            if (thana) next.upazila = thana.bn;
          } else {
            const upazilaCandidates = [address.county, address.city_district, address.municipality, address.town];
            const upazila = locations.upazilas.find(x => x.districtId === geo?.id && upazilaCandidates.some(candidate => {
              const c = normalize(candidate);
              return c && (c === normalize(x.name) || c === normalize(x.bn) || c.includes(normalize(x.name)) || normalize(x.name).includes(c));
            }));
            if (upazila) next.upazila = upazila.bn;
          }
          const locality = [address.hamlet, address.neighbourhood, address.residential, address.quarter, address.village].find(Boolean);
          if (locality) next.village = locality;
          onChange(next);
          setLocationMessage(next.upazila
            ? "GPS থেকে কাছাকাছি জেলা ও উপজেলা/থানা বসানো হয়েছে—সঠিকতা দেখে নিন।"
            : "জেলা পাওয়া গেছে। উপজেলা/থানা তালিকা থেকে মিলিয়ে নির্বাচন করুন।");
        } else {
          const locality = [address.hamlet, address.neighbourhood, address.suburb, address.residential, address.village].find(Boolean);
          if (locality) onChange({ ...value, village: locality });
          setLocationMessage("GPS পাওয়া গেছে, তবে জেলা নিশ্চিত করা যায়নি। জেলা হাতে নির্বাচন করুন।");
        }
      } catch {
        setLocationMessage("এলাকার নাম পাওয়া যায়নি। আবার চেষ্টা করুন অথবা হাতে নির্বাচন করুন।");
      } finally {
        setLocating(false);
      }
    }, error => {
      setLocating(false);
      setLocationMessage(error.code === 1
        ? "GPS অনুমতি দেওয়া হয়নি। ব্রাউজারের Location permission চালু করে আবার চেষ্টা করুন।"
        : "বর্তমান অবস্থান পাওয়া যায়নি। GPS চালু করে আবার চেষ্টা করুন।");
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  };
  return <div className={`grid gap-4 ${className}`}>
    <div className="rounded-xl border border-violet-200 bg-violet-50 p-3">
      <button type="button" onClick={useCurrentLocation} disabled={locating} className="min-h-11 w-full rounded-lg bg-violet-700 px-4 py-2 font-semibold text-white disabled:opacity-60">
        {locating ? "অবস্থান খোঁজা হচ্ছে..." : "📍 আমার বর্তমান অবস্থান ব্যবহার করুন"}
      </button>
      {locationMessage ? <p role="status" aria-live="polite" className="mt-2 text-sm text-slate-700">{locationMessage}</p> : <p className="mt-2 text-xs text-slate-600">বাটনে চাপলে ব্রাউজার GPS অনুমতি চাইবে। এলাকার নাম খুঁজতে স্থানাঙ্ক OpenStreetMap-এ পাঠানো হবে। ফল আনুমানিক হতে পারে—জমা দেওয়ার আগে যাচাই করুন।</p>}
    </div>

    <SearchPicker label="জেলা" placeholder="জেলার নাম লিখে খুঁজুন..." value={value.district_id || ""} options={districtOptions} required={required} onSelect={option => set("district_id", option?.value || "")} />
    <SearchPicker label={isDhaka ? "উপজেলা / ঢাকা মহানগর থানা" : "উপজেলা"} placeholder="উপজেলা বা থানার নাম লিখে খুঁজুন..." value={value.upazila || ""} options={upazilaOptions} required={required} disabled={!geoDistrict} onSelect={option => set("upazila", option?.value || "")} />
    {selectedUpazila?.isThana
      ? <label className="form-control"><span className="label-text mb-1">ওয়ার্ড / এলাকা (ঐচ্ছিক)</span><input className="input input-bordered" value={value.union_name || ""} onChange={e => set("union_name", e.target.value)} maxLength={120} placeholder="যেমন: মোহাম্মদপুর, বসিলা, আদাবর"/></label>
      : <SearchPicker label="ইউনিয়ন / ওয়ার্ড (ঐচ্ছিক)" placeholder="ইউনিয়ন বা ওয়ার্ড লিখে খুঁজুন..." value={value.union_name || ""} options={unionOptions} disabled={!selectedUpazila} onSelect={option => set("union_name", option?.value || "")} />}
    <label className="form-control"><span className="label-text mb-1">গ্রাম / মহল্লা / এলাকা (ঐচ্ছিক)</span><input className="input input-bordered" value={value.village || ""} onChange={e => set("village", e.target.value)} maxLength={150} placeholder="নিজের গ্রাম, মহল্লা বা এলাকার নাম লিখুন"/></label>
    <p className="text-xs text-base-content/55">জেলা, উপজেলা, ইউনিয়ন বা ঢাকা মহানগর থানা—নাম লিখে সার্চ করে নির্বাচন করুন। তালিকায় না পেলে নিচের এলাকা ঘরে লিখতে পারবেন।</p>
  </div>;
}
