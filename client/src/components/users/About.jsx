import React from "react";
import { ShieldCheck, Users, Award, Globe } from "lucide-react";

export const About = () => {
  return (
    <div className="min-h-screen bg-slate-50 px-6 py-12">
      {/* Header */}
      <div className="max-w-5xl mx-auto text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-800">About Us</h1>
        <p className="mt-4 text-slate-600 text-lg">
          A smart and secure platform to generate, manage, and verify digital certificates.
        </p>
      </div>

      {/* Project Overview */}
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center mb-16">
        <div>
          <h2 className="text-2xl font-semibold text-slate-800 mb-4">
            Our Project
          </h2>
          <p className="text-slate-600 leading-relaxed">
            Our Certificate Management System is designed to simplify the process of
            creating, distributing, and verifying certificates for institutions,
            organizations, and training programs. Admins can generate certificates
            digitally, students can access them easily, and public users can verify
            authenticity without hassle.
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow p-8">
          <img
            src="./certicates.png"
            alt="certificate"
            className="w-full"
          />
        </div>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto mb-16">
        <h2 className="text-2xl font-semibold text-center text-slate-800 mb-10">
          Why Choose Our Platform?
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <FeatureCard
            icon={<Award className="text-indigo-600" />}
            title="Easy Certificate Generation"
            desc="Create professional certificates in minutes using predefined templates."
          />
          <FeatureCard
            icon={<ShieldCheck className="text-green-600" />}
            title="Secure & Verified"
            desc="Each certificate is uniquely generated and can be verified securely."
          />
          <FeatureCard
            icon={<Users className="text-blue-600" />}
            title="Role-Based Access"
            desc="Separate access for Admin, Student, and Public users."
          />
          <FeatureCard
            icon={<Globe className="text-purple-600" />}
            title="Anywhere Access"
            desc="Access certificates anytime, anywhere from any device."
          />
        </div>
      </div>

      {/* Vision */}
      <div className="max-w-5xl mx-auto bg-indigo-600 rounded-2xl text-white p-10 text-center">
        <h2 className="text-2xl font-semibold mb-4">Our Vision</h2>
        <p className="leading-relaxed text-indigo-100">
          We aim to replace manual and paper-based certification systems with a
          fully digital, reliable, and transparent solution that saves time,
          reduces fraud, and improves trust between institutions and learners.
        </p>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <div className="bg-white rounded-2xl shadow-md p-6 text-center hover:shadow-lg transition">
      <div className="flex justify-center mb-4">{icon}</div>
      <h3 className="font-semibold text-slate-800 mb-2">{title}</h3>
      <p className="text-sm text-slate-600">{desc}</p>
    </div>
  );
}
