import React from 'react';
import { Filter, X } from 'lucide-react';
import { SKILLS, LOCATIONS, INTERNSHIP_CATEGORIES, DURATION_OPTIONS } from '../utils/constants';

const SkillFilter = ({ filters, onFiltersChange, onClearFilters, maxStipend = 50000 }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Filter className="h-5 w-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
        </div>
        <button
          onClick={onClearFilters}
          className="text-sm text-gray-600 hover:text-gray-900 flex items-center space-x-1"
        >
          <X className="h-4 w-4" />
          <span>Clear all</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Skills Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Skills
          </label>
          <select
            value={filters.skills}
            onChange={(e) => onFiltersChange('skills', e.target.value)}
            className="input-field"
            multiple
            size={4}
          >
            {SKILLS.map(skill => (
              <option key={skill} value={skill}>{skill}</option>
            ))}
          </select>
        </div>

        {/* Location Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Location
          </label>
          <select
            value={filters.location}
            onChange={(e) => onFiltersChange('location', e.target.value)}
            className="input-field"
          >
            <option value="">All Locations</option>
            {LOCATIONS.map(location => (
              <option key={location} value={location}>{location}</option>
            ))}
          </select>
        </div>

        {/* Category Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category
          </label>
          <select
            value={filters.category}
            onChange={(e) => onFiltersChange('category', e.target.value)}
            className="input-field"
          >
            <option value="">All Categories</option>
            {INTERNSHIP_CATEGORIES.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        {/* Duration Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Duration
          </label>
          <select
            value={filters.duration}
            onChange={(e) => onFiltersChange('duration', e.target.value)}
            className="input-field"
          >
            <option value="">Any Duration</option>
            {DURATION_OPTIONS.map(duration => (
              <option key={duration} value={duration}>{duration}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Stipend Range Filter */}
      <div className="mt-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Stipend Range: ₹{filters.stipendRange[0]} - ₹{filters.stipendRange[1]}
        </label>
        <input
          type="range"
          min="0"
          max={maxStipend}
          step="100"
          value={filters.stipendRange[1]}
          onChange={(e) => onFiltersChange('stipendRange', [0, parseInt(e.target.value)])}
          className="w-full"
        />
      </div>
    </div>
  );
};

export default SkillFilter;