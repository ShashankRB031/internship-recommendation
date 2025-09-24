import React, { useState, useEffect } from 'react';
import { Search, Filter, Grid, List } from 'lucide-react';
import InternshipCard from '../components/InternshipCard';
import SkillFilter from '../components/SkillFilter';
import { internshipAPI } from '../services/api';

const InternshipList = () => {
  const [internships, setInternships] = useState([]);
  const [filteredInternships, setFilteredInternships] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    skills: [],
    location: '',
    category: '',
    stipendRange: [0, 5000],
    duration: ''
  });
  const [viewMode, setViewMode] = useState('grid');
  const [maxStipend, setMaxStipend] = useState(50000);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function fetchAll() {
      try {
        const data = await internshipAPI.getInternships();
        if (!isMounted) return;
        const list = Array.isArray(data) ? data : [];
        setInternships(list);
        setFilteredInternships(list);
        // Compute dynamic stipend upper bound
        const maxSeen = list.reduce((mx, it) => {
          const val = typeof it.stipend === 'number' ? it.stipend : parseInt(it.stipend || 0);
          return isNaN(val) ? mx : Math.max(mx, val);
        }, 0);
        const dynamicMax = Math.max(5000, maxSeen || 0);
        setMaxStipend(dynamicMax);
        setFilters(prev => ({ ...prev, stipendRange: [0, dynamicMax] }));
      } catch (e) {
        setInternships([]);
        setFilteredInternships([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchAll();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    filterInternships();
  }, [searchTerm, filters, internships]);

  const filterInternships = () => {
    let filtered = internships;

    // Apply search term
    if (searchTerm) {
      filtered = filtered.filter(internship =>
        internship.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        internship.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        internship.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase())) ||
        internship.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply filters
    filtered = filtered.filter(internship => {
      if (filters.skills.length > 0 && !filters.skills.some(skill => 
        internship.skills.map(s => s.toLowerCase()).includes(skill.toLowerCase())
      )) {
        return false;
      }
      
      if (filters.location && internship.location.toLowerCase() !== filters.location.toLowerCase()) {
        return false;
      }
      
      if (filters.category && internship.category.toLowerCase() !== filters.category.toLowerCase()) {
        return false;
      }
      
      if (internship.stipend < filters.stipendRange[0] || internship.stipend > filters.stipendRange[1]) {
        return false;
      }
      
      if (filters.duration && internship.duration !== filters.duration) {
        return false;
      }
      
      return true;
    });

    setFilteredInternships(filtered);
  };

  const handleFiltersChange = (filterType, value) => {
    setFilters(prev => ({ ...prev, [filterType]: value }));
  };

  const handleClearFilters = () => {
    setFilters({
      skills: [],
      location: '',
      category: '',
      stipendRange: [0, 5000],
      duration: ''
    });
    setSearchTerm('');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Browse Internships
          </h1>
          <p className="text-lg text-gray-600">
            Discover {internships.length} available internships in the PM Internship Scheme
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search internships by title, company, or skills..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* View Controls */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">
              Showing {filteredInternships.length} of {internships.length} internships
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg ${
                viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-600'
              }`}
            >
              <Grid className="h-5 w-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg ${
                viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-600'
              }`}
            >
              <List className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Filters */}
        <SkillFilter
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onClearFilters={handleClearFilters}
          maxStipend={maxStipend}
        />

        {/* Results */}
        <div>
          {filteredInternships.length === 0 ? (
            <div className="text-center py-12">
              <Filter className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No internships found</h3>
              <p className="text-gray-600">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
                : 'grid-cols-1'
            }`}>
              {filteredInternships.map((internship) => (
                <InternshipCard
                  key={internship.id}
                  internship={internship}
                  showMatchScore={false}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InternshipList;