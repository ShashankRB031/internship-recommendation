import React from 'react';
import { MapPin, Calendar, IndianRupee, Star, Building } from 'lucide-react';

const InternshipCard = ({ internship, showMatchScore = false }) => {
  return (
    <div className="card p-6 hover:scale-105 transition-transform duration-200">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {internship.title}
          </h3>
          <div className="flex items-center text-gray-600 mb-2">
            <Building className="h-4 w-4 mr-1" />
            <span className="text-sm">{internship.company}</span>
          </div>
        </div>
        
        {showMatchScore && (
          <div className="flex items-center bg-green-100 text-green-800 px-2 py-1 rounded-full">
            <Star className="h-3 w-3 mr-1" />
            <span className="text-xs font-medium">{internship.matchScore}%</span>
          </div>
        )}
      </div>

      <div className="flex items-center text-sm text-gray-600 mb-3 space-x-4">
        <div className="flex items-center">
          <MapPin className="h-4 w-4 mr-1" />
          <span>{internship.location}</span>
        </div>
        <div className="flex items-center">
          <Calendar className="h-4 w-4 mr-1" />
          <span>{internship.duration}</span>
        </div>
        <div className="flex items-center">
          <IndianRupee className="h-4 w-4 mr-1" />
          <span>{internship.stipend}/month</span>
        </div>
      </div>

      <p className="text-gray-700 text-sm mb-4 line-clamp-3">
        {internship.description}
      </p>

      <div className="mb-4">
        <div className="flex flex-wrap gap-1">
          {internship.skills.slice(0, 4).map((skill, index) => (
            <span
              key={index}
              className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded"
            >
              {skill}
            </span>
          ))}
          {internship.skills.length > 4 && (
            <span className="inline-block bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
              +{internship.skills.length - 4} more
            </span>
          )}
        </div>
      </div>

      <button className="w-full btn-primary py-2 text-sm">
        Apply Now
      </button>
    </div>
  );
};

export default InternshipCard;