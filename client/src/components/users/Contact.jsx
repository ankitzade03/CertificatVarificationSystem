
import { Phone, Mail, MapPin } from "lucide-react";

// Utility to generate random Indian phone number
const generatePhone = () => {
  const start = Math.floor(Math.random() * 4) + 6; // 6–9
  let number = start.toString();
  for (let i = 0; i < 9; i++) {
    number += Math.floor(Math.random() * 10);
  }
  return `+91 ${number}`;
};

export const Contact = () =>{
  const phone = generatePhone();

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-12">
      {/* Header */}
      <div className="max-w-5xl mx-auto text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-800">Contact Us</h1>
        <p className="mt-4 text-slate-600 text-lg">
          Get in touch with us for support, queries, or collaboration.
        </p>
      </div>

      {/* Contact Cards */}
      <div className="max-w-6xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Phone */}
        <ContactCard
          icon={<Phone className="text-indigo-600" />}
          title="Phone"
          value={phone}
          desc="Available Mon–Fri, 9 AM to 6 PM"
        />

        {/* Email */}
        <ContactCard
          icon={<Mail className="text-green-600" />}
          title="Email"
          value="support@certifyhub.com"
          desc="We usually reply within 24 hours"
        />

        {/* Address */}
        <ContactCard
          icon={<MapPin className="text-purple-600" />}
          title="Office"
          value="Nagpur, Maharashtra, India"
          desc="Remote-first digital platform"
        />
      </div>

      {/* Footer Message */}
      <div className="max-w-4xl mx-auto mt-16 bg-indigo-600 rounded-2xl text-white p-10 text-center">
        <h2 className="text-2xl font-semibold mb-3">We’re Here to Help</h2>
        <p className="text-indigo-100 leading-relaxed">
          Whether you are an admin managing certificates, a student accessing
          your achievements, or a public user verifying authenticity — our
          support team is always ready to assist you.
        </p>
      </div>
    </div>
  );
}

function ContactCard({ icon, title, value, desc }) {
  return (
    <div className="bg-white rounded-2xl shadow-md p-8 text-center hover:shadow-lg transition">
      <div className="flex justify-center mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-slate-800 mb-2">{title}</h3>
      <p className="font-medium text-slate-700 mb-1">{value}</p>
      <p className="text-sm text-slate-500">{desc}</p>
    </div>
  );
}
