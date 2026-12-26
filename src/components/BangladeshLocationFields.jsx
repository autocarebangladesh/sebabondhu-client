"use client";
import locations from "@/data/bangladesh-locations.json";

export default function BangladeshLocationFields({ districts = [], value = {}, onChange, required = true, className = "" }) {
  const selectedDistrict = districts.find(d => d.id === value.district_id);
  const districtAliases = { "নড়াইল": "Narail", "নোয়াখালী": "Noakhali", "পঞ্চগড়": "Panchagarh", "ব্রাহ্মণবাড়িয়া": "Brahmanbaria", "রাঙামাটি": "Rangamati", "শরীয়তপুর": "Shariatpur" };
  const geoDistrict = locations.districts.find(d => d.bn === selectedDistrict?.district_name || d.name === districtAliases[selectedDistrict?.district_name] || d.name.toLowerCase() === selectedDistrict?.district_name?.toLowerCase());
  const upazilas = geoDistrict ? locations.upazilas.filter(x => x.districtId === geoDistrict.id) : [];
  const selectedUpazila = upazilas.find(x => x.bn === value.upazila || x.name === value.upazila);
  const unions = selectedUpazila ? locations.unions.filter(x => x.upazilaId === selectedUpazila.id) : [];
  const set = (key, val) => onChange({ ...value, [key]: val, ...(key === "district_id" ? { upazila: "", union_name: "" } : {}), ...(key === "upazila" ? { union_name: "" } : {}) });
  return <div className={`grid gap-4 ${className}`}>
    <label className="form-control"><span className="label-text mb-1">জেলা {required ? "*" : ""}</span><select className="select select-bordered" value={value.district_id || ""} onChange={e => set("district_id", e.target.value)} required={required}><option value="">জেলা নির্বাচন করুন</option>{districts.map(d => <option key={d.id} value={d.id}>{d.district_name}</option>)}</select></label>
    <label className="form-control"><span className="label-text mb-1">উপজেলা {required ? "*" : ""}</span><select className="select select-bordered" value={value.upazila || ""} onChange={e => set("upazila", e.target.value)} required={required} disabled={!geoDistrict}><option value="">উপজেলা নির্বাচন করুন</option>{upazilas.map(x => <option key={x.id} value={x.bn}>{x.bn}</option>)}</select></label>
    <label className="form-control"><span className="label-text mb-1">ইউনিয়ন / ওয়ার্ড (ঐচ্ছিক)</span><select className="select select-bordered" value={value.union_name || ""} onChange={e => set("union_name", e.target.value)} disabled={!selectedUpazila}><option value="">ইউনিয়ন / ওয়ার্ড নির্বাচন করুন</option>{unions.map(x => <option key={x.id} value={x.bn}>{x.bn}</option>)}</select></label>
    <label className="form-control"><span className="label-text mb-1">গ্রাম / মহল্লা (ঐচ্ছিক)</span><input className="input input-bordered" value={value.village || ""} onChange={e => set("village", e.target.value)} maxLength={150} placeholder="নিজের গ্রামের বা মহল্লার নাম লিখুন"/></label>
  </div>;
}
