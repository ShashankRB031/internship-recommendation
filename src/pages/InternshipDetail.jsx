import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, IndianRupee, Building, Users, Clock } from 'lucide-react';
import { internshipAPI } from '../services/api';

const InternshipDetail = () => {
  const { id } = useParams();
  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function fetchOne() {
      try {
        const data = await internshipAPI.getInternship(id);
        if (isMounted) setInternship(data);
      } catch (e) {
        if (isMounted) setInternship(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchOne();
    return () => { isMounted = false; };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!internship) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Internship not found</h2>
          <Link to="/internships" className="text-blue-600 hover:text-blue-700">
            Back to internships
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Back Button */}
        <Link
          to="/internships"
          className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to internships
        </Link>

        {/* Internship Header */}
        <div className="card p-8 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {internship.title}
              </h1>
              <div className="flex items-center text-lg text-gray-600 mb-4">
                <Building className="h-5 w-5 mr-2" />
                <span>{internship.company}</span>
              </div>
            </div>
            <span className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
              {internship.category}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="flex items-center text-gray-600">
              <MapPin className="h-5 w-5 mr-2" />
              <span>{internship.location}</span>
            </div>
            <div className="flex items-center text-gray-600">
              <Calendar className="h-5 w-5 mr-2" />
              <span>{internship.duration}</span>
            </div>
            <div className="flex items-center text-gray-600">
              <IndianRupee className="h-5 w-5 mr-2" />
              <span>₹{internship.stipend}/month</span>
            </div>
          </div>

          <button className="w-full btn-primary py-3 text-lg">
            Apply for this Internship
          </button>
        </div>

        {/* Internship Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Internship Description
              </h2>
              <p className="text-gray-700 leading-relaxed">
                {internship.description}
              </p>
            </div>

            {/* Responsibilities */}
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Key Responsibilities
              </h2>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  Conduct research and analysis on policy-related matters
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  Collaborate with team members on project development
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  Prepare reports and presentations for stakeholders
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  Participate in meetings and provide technical insights
                </li>
              </ul>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Skills Required */}
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Skills Required</h3>
              <div className="flex flex-wrap gap-2">
                {internship.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="inline-block bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Quick Info */}
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Internship Details</h3>
              <div className="space-y-3">
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="h-4 w-4 mr-2" />
                  <span>Start Date: {internship.startDate}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Users className="h-4 w-4 mr-2" />
                  <span>Positions: 2-4 available</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Building className="h-4 w-4 mr-2" />
                  <span>Type: {internship.location === 'Remote' ? 'Remote' : 'On-site'}</span>
                </div>
              </div>
            </div>

            {/* Application Tips */}
            <div className="card p-6 bg-blue-50 border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">Application Tip</h3>
              <p className="text-blue-800 text-sm">
                Make sure to highlight your experience with {internship.skills.slice(0, 2).join(' and ')} 
                in your application. Tailor your resume to match the internship requirements.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InternshipDetail;