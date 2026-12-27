export default function DataTransparencyNotice() {
  return (
    <aside className="border-b border-amber-300 bg-amber-50 px-4 py-3 text-amber-950" role="note" aria-label="তথ্যের স্বচ্ছতা">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-extrabold">তথ্যের স্বচ্ছতা ও নির্ভরযোগ্যতা</p>
        <ul className="mt-1 list-inside list-disc space-y-1 text-xs leading-5 sm:text-sm">
          <li>সব এলাকার দোকান, হাসপাতাল, পরিবহন, অফিস ও গ্রামের রাস্তার তথ্য এখনো ডাটাবেসে পূর্ণভাবে যোগ হয়নি।</li>
          <li>শুধু যাচাইকৃত তথ্যই নির্দিষ্ট তালিকায় দেখানো হবে।</li>
          <li>তথ্য না থাকলে সিস্টেম কোনো তথ্য বানিয়ে দেখাবে না।</li>
        </ul>
        <p className="mt-1 text-xs font-semibold">জরুরি প্রয়োজনে জাতীয় জরুরি নম্বর <a className="underline" href="tel:999">৯৯৯</a> ব্যবহার করুন।</p>
      </div>
    </aside>
  );
}
