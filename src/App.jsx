import React, { useState, useEffect, useMemo } from 'react';
import { Search, MapPin, Phone, Mail, Globe, Menu, X, Filter, Star, Play, ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import './App.css';

// Mock database - keeping empty since we load from CSV
const businessDatabase = [];

// Featured YouTube videos (curated Indigenous entrepreneur content)
const featuredVideos = [
  {
    id: 1,
    title: "Indigenous Entrepreneurs Leading Change in Canada",
    videoId: "vlzbhvsV3Es", // Real Indigenous entrepreneur video
    thumbnail: "/api/placeholder/300/200"
  },
  {
    id: 2,
    title: "Traditional Crafts Meet Modern Business",
    videoId: "dQw4w9WgXcQ",
    thumbnail: "/api/placeholder/300/200"
  },
  {
    id: 3,
    title: "Building Successful Indigenous Businesses",
    videoId: "dQw4w9WgXcQ",
    thumbnail: "/api/placeholder/300/200"
  },
  {
    id: 4,
    title: "From Community to Commerce: Success Stories",
    videoId: "dQw4w9WgXcQ",
    thumbnail: "/api/placeholder/300/200"
  }
];

const categories = ["All", "Consulting", "Construction & Engineering", "Professional Services", "Arts & Culture", "Food & Hospitality", "Retail", "Education & Training", "Environmental Services", "Technology", "Transportation & Logistics", "Media & Publishing", "General Services"];
const provinces = ["All", "Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador", "Northwest Territories", "Nova Scotia", "Nunavut", "Ontario", "Prince Edward Island", "Quebec", "Saskatchewan", "Yukon"];

const IndigenousBusinessDirectory = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProvince, setSelectedProvince] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [featuredSlideIndex, setFeaturedSlideIndex] = useState(0);
  const [videoSlideIndex, setVideoSlideIndex] = useState(0);
  const [csvData, setCsvData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [businessesPerPage] = useState(50); // Show 50 businesses per page
  const [sortBy, setSortBy] = useState('newest'); // Sort option

  // Combine mock data with CSV data
  const allBusinesses = [...businessDatabase, ...csvData];

  // Robust CSV Processing Function
  const processCSVData = (csvText) => {
    return new Promise((resolve) => {
      try {
        console.log('Starting robust CSV processing...');
        
        // More robust CSV parsing function
        const parseCSVLine = (line) => {
          const result = [];
          let current = '';
          let inQuotes = false;
          let i = 0;
          
          while (i < line.length) {
            const char = line[i];
            
            if (char === '"') {
              if (inQuotes && line[i + 1] === '"') {
                // Handle escaped quotes ("")
                current += '"';
                i += 2;
              } else {
                // Toggle quote state
                inQuotes = !inQuotes;
                i++;
              }
            } else if (char === ',' && !inQuotes) {
              // End of field
              result.push(current.trim());
              current = '';
              i++;
            } else {
              current += char;
              i++;
            }
          }
          
          // Don't forget the last field
          result.push(current.trim());
          return result;
        };
        
        // Split into lines and clean up
        const lines = csvText.split(/\r?\n/).filter(line => line.trim());
        console.log('Total lines in CSV:', lines.length);
        
        if (lines.length === 0) {
          console.log('No lines found in CSV');
          resolve([]);
          return;
        }
        
        // Parse header line
        const headers = parseCSVLine(lines[0]);
        console.log('Headers found:', headers);
        console.log('Header count:', headers.length);
        
        // Find column indices more flexibly
        const findColumnIndex = (possibleNames) => {
          for (const name of possibleNames) {
            const index = headers.findIndex(h => 
              h.toLowerCase().replace(/[^a-z]/g, '').includes(name.toLowerCase().replace(/[^a-z]/g, ''))
            );
            if (index !== -1) return index;
          }
          return -1;
        };
        
        const nameIndex = findColumnIndex(['companyoperatingname', 'companylegalname', 'name', 'business']);
        const descIndex = findColumnIndex(['companydescription', 'description', 'desc']);
        const emailIndex = findColumnIndex(['email']);
        const phoneIndex = findColumnIndex(['phonenumber', 'phone', 'tel']);
        const websiteIndex = findColumnIndex(['url', 'website', 'web']);
        const cityIndex = findColumnIndex(['city']);
        const provinceIndex = findColumnIndex(['province', 'state']);
        const address1Index = findColumnIndex(['address1', 'address']);
        const address2Index = findColumnIndex(['address2']);
        const postalIndex = findColumnIndex(['postalcode', 'postal', 'zip']);
        const naicsIndex = findColumnIndex(['naics', 'industry']);
        const featuredIndex = findColumnIndex(['featured', 'highlight', 'showcase']);
        
        console.log('Column indices found:', {
          nameIndex, descIndex, emailIndex, phoneIndex, websiteIndex,
          cityIndex, provinceIndex, address1Index, address2Index, postalIndex, naicsIndex, featuredIndex
        });
        
        // Check if we found essential columns
        if (nameIndex === -1) {
          console.error('Could not find company name column');
          resolve([]);
          return;
        }
        
        if (descIndex === -1) {
          console.error('Could not find description column');
          resolve([]);
          return;
        }
        
        // Process data rows
        const processedData = [];
        let validRowCount = 0;
        let skippedRowCount = 0;
        
        for (let i = 1; i < lines.length; i++) { // Process all rows
          const line = lines[i];
          if (!line.trim()) continue;
          
          try {
            const values = parseCSVLine(line);
            
            // Extract business data with null checks and URL decoding
            const name = nameIndex >= 0 && values[nameIndex] ? 
              values[nameIndex].replace(/['"]/g, '').split(' or ')[0].trim() : '';
            const description = descIndex >= 0 && values[descIndex] ? 
              values[descIndex].trim() : '';
            
            // Decode URL-encoded contact information
            const decodeContactField = (field) => {
              if (!field) return '';
              try {
                // First decode URL encoding
                let decoded = decodeURIComponent(field.trim());
                // Clean up any remaining artifacts
                decoded = decoded.replace(/[\x00-\x1F\x7F]/g, ''); // Remove control characters
                return decoded;
              } catch (e) {
                // If decoding fails, return original cleaned field
                return field.replace(/[\x00-\x1F\x7F]/g, '').trim();
              }
            };
            
            const email = emailIndex >= 0 && values[emailIndex] ? 
              decodeContactField(values[emailIndex]) : '';
            const phone = phoneIndex >= 0 && values[phoneIndex] ? 
              decodeContactField(values[phoneIndex]) : '';
            const website = websiteIndex >= 0 && values[websiteIndex] ? 
              decodeContactField(values[websiteIndex]) : '';
            const city = cityIndex >= 0 && values[cityIndex] ? 
              values[cityIndex].trim() : '';
            const province = provinceIndex >= 0 && values[provinceIndex] ? 
              values[provinceIndex].trim() : '';
            const address1 = address1Index >= 0 && values[address1Index] ? 
              values[address1Index].trim() : '';
            const address2 = address2Index >= 0 && values[address2Index] ? 
              values[address2Index].trim() : '';
            const postal = postalIndex >= 0 && values[postalIndex] ? 
              values[postalIndex].trim() : '';
            const naics = naicsIndex >= 0 && values[naicsIndex] ? 
              values[naicsIndex].trim() : '';
            
            // Check if business is marked as featured
            const featuredValue = featuredIndex >= 0 && values[featuredIndex] ? 
              values[featuredIndex].trim().toLowerCase() : '';
            const isFeatured = featuredValue === 'true' || featuredValue === 'yes' || featuredValue === '1';
            
            // Debug first few rows with contact info
            if (i <= 10) {
              console.log(`Row ${i} contact data:`, { 
                name: name.substring(0, 30), 
                email: `"${email}"`, 
                phone: `"${phone}"`,
                website: `"${website}"`,
                emailIndex,
                phoneIndex, 
                websiteIndex,
                rawEmail: values[emailIndex],
                rawPhone: values[phoneIndex],
                rawWebsite: values[websiteIndex]
              });
            }
            
            // More lenient validation - just need name and some description
            if (!name || name.length < 2) {
              if (i <= 10) console.log(`Skipping row ${i}: invalid name "${name}"`);
              skippedRowCount++;
              continue;
            }
            
            if (!description || description.length < 10) {
              if (i <= 10) console.log(`Skipping row ${i}: invalid description "${description.substring(0, 30)}"`);
              skippedRowCount++;
              continue;
            }
            
            // Build full address
            const fullAddress = [address1, address2, city, province, postal]
              .filter(part => part && part.trim())
              .join(', ');
            
            // Determine category
            const category = determineCategoryFromNAICS(naics, description);
            
            processedData.push({
              id: `gov_${i}`,
              name: name,
              description: description,
              address: fullAddress,
              email: email,
              website: website ? (website.startsWith('http') ? website : `https://${website}`) : '',
              phone: phone,
              category: category,
              province: province,
              city: city,
              featured: isFeatured,
              coordinates: null
            });
            
            validRowCount++;
            
          } catch (rowError) {
            console.error(`Error parsing row ${i}:`, rowError);
            skippedRowCount++;
          }
        }
        
        console.log(`Processing complete: ${validRowCount} valid rows, ${skippedRowCount} skipped`);
        console.log('Final processed data count:', processedData.length);
        console.log('Sample processed businesses:', processedData.slice(0, 3));
        resolve(processedData);
        
      } catch (error) {
        console.error('CSV parsing error:', error);
        resolve([]); // Return empty array on error
      }
    });
  };

  // Helper function to determine category based on NAICS codes and description
  const determineCategoryFromNAICS = (naicsCode, description) => {
    const desc = description.toLowerCase();
    const naics = naicsCode.toLowerCase();
    
    // Check NAICS codes first for more accurate categorization
    if (naics.includes('541') || naics.includes('consulting') || desc.includes('consulting') || desc.includes('advisory')) {
      return 'Consulting';
    } else if (naics.includes('23') || naics.includes('construction') || desc.includes('construction') || desc.includes('building') || desc.includes('installation')) {
      return 'Construction & Engineering';
    } else if (naics.includes('54') || naics.includes('professional') || desc.includes('professional services') || desc.includes('technical')) {
      return 'Professional Services';
    } else if (naics.includes('71') || desc.includes('art') || desc.includes('craft') || desc.includes('cultural') || desc.includes('creative')) {
      return 'Arts & Culture';
    } else if (naics.includes('72') || desc.includes('food') || desc.includes('catering') || desc.includes('restaurant')) {
      return 'Food & Hospitality';
    } else if (naics.includes('44') || naics.includes('45') || desc.includes('retail') || desc.includes('store') || desc.includes('shop')) {
      return 'Retail';
    } else if (desc.includes('training') || desc.includes('education') || desc.includes('leadership') || desc.includes('coaching')) {
      return 'Education & Training';
    } else if (desc.includes('environmental') || desc.includes('clean') || desc.includes('remediation')) {
      return 'Environmental Services';
    } else if (desc.includes('technology') || desc.includes('software') || desc.includes('IT') || desc.includes('digital')) {
      return 'Technology';
    } else if (desc.includes('transport') || desc.includes('logistics') || desc.includes('shipping')) {
      return 'Transportation & Logistics';
    } else if (desc.includes('publishing') || desc.includes('writing') || desc.includes('editing') || desc.includes('media')) {
      return 'Media & Publishing';
    }
    
    return 'General Services';
  };

  // Load CSV data on component mount
  useEffect(() => {
    console.log('useEffect running - about to load CSV');
    
    const loadCSVData = async () => {
      try {
        console.log('loadCSVData function started');
        setIsLoading(true);
        console.log('Attempting to load CSV from /indigenous-businesses.csv');
        
        const response = await fetch('/indigenous-businesses.csv');
        console.log('Response received:', response);
        console.log('Response status:', response.status);
        console.log('Response ok:', response.ok);
        
        if (!response.ok) {
          throw new Error(`Failed to load CSV: ${response.status}`);
        }
        
        const csvText = await response.text();
        console.log('CSV loaded successfully');
        console.log('CSV first 200 characters:', csvText.substring(0, 200));
        console.log('CSV total length:', csvText.length);
        
        // Check if CSV is UTF-16 encoded and convert to UTF-8
        let processedCsvText = csvText;
        if (csvText.includes('\x00') || csvText.charCodeAt(0) === 0xFEFF) {
          console.log('Detected UTF-16 encoding, converting...');
          // Remove null bytes that indicate UTF-16 encoding
          processedCsvText = csvText.replace(/\x00/g, '');
          // Remove BOM if present
          if (processedCsvText.charCodeAt(0) === 0xFEFF) {
            processedCsvText = processedCsvText.substring(1);
          }
          console.log('Converted CSV first 200 characters:', processedCsvText.substring(0, 200));
        }
        
        const processedData = await processCSVData(processedCsvText);
        console.log('Processing completed');
        console.log('Processed data count:', processedData.length);
        console.log('First few businesses:', processedData.slice(0, 3));
        
        setCsvData(processedData);
        setLoadError(null);
        console.log('CSV data set successfully');
      } catch (error) {
        console.error('Error loading CSV:', error);
        setLoadError('Could not load business data. Using sample data only.');
      } finally {
        setIsLoading(false);
        console.log('Loading finished');
      }
    };

    loadCSVData();
  }, []);

  // Filter and sort businesses based on search, filters, and sort option
  const filteredBusinesses = useMemo(() => {
    console.log('Filtering businesses...', {
      allBusinessesCount: allBusinesses.length,
      searchTerm,
      selectedCategory,
      selectedProvince,
      sortBy
    });
    
    const filtered = allBusinesses.filter(business => {
      // Debug first few businesses
      if (allBusinesses.indexOf(business) < 3) {
        console.log(`Business ${allBusinesses.indexOf(business)}:`, {
          name: business.name,
          city: business.city,
          category: business.category,
          province: business.province
        });
      }
      
      const matchesSearch = !searchTerm || 
        business.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        business.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        business.city.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = selectedCategory === 'All' || business.category === selectedCategory;
      const matchesProvince = selectedProvince === 'All' || business.province === selectedProvince;
      
      const matches = matchesSearch && matchesCategory && matchesProvince;
      
      // Debug filtering for first few businesses
      if (allBusinesses.indexOf(business) < 3) {
        console.log(`Business ${allBusinesses.indexOf(business)} matches:`, {
          matchesSearch,
          matchesCategory,
          matchesProvince,
          finalMatch: matches
        });
      }
      
      return matches;
    });

    // Sort the filtered results
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          // Use the row index (higher index = newer in CSV)
          const aIndex = parseInt(a.id.replace('gov_', '')) || 0;
          const bIndex = parseInt(b.id.replace('gov_', '')) || 0;
          return bIndex - aIndex;
        case 'oldest':
          const aIndexOld = parseInt(a.id.replace('gov_', '')) || 0;
          const bIndexOld = parseInt(b.id.replace('gov_', '')) || 0;
          return aIndexOld - bIndexOld;
        case 'a-z':
          return a.name.localeCompare(b.name);
        case 'z-a':
          return b.name.localeCompare(a.name);
        default:
          return 0;
      }
    });
    
    console.log('Filtering and sorting result:', sorted.length);
    return sorted;
  }, [searchTerm, selectedCategory, selectedProvince, allBusinesses, sortBy]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredBusinesses.length / businessesPerPage);
  const startIndex = (currentPage - 1) * businessesPerPage;
  const endIndex = startIndex + businessesPerPage;
  const currentBusinesses = filteredBusinesses.slice(startIndex, endIndex);

  // Reset to page 1 when filters or sorting change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, selectedProvince, sortBy]);

  const goToPage = (page) => {
    setCurrentPage(page);
    // Scroll to top of business listings
    document.querySelector('main')?.scrollIntoView({ behavior: 'smooth' });
  };

  const nextPage = () => {
    if (currentPage < totalPages) {
      goToPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      goToPage(currentPage - 1);
    }
  };

  const featuredBusinesses = allBusinesses.filter(b => b.featured);

  console.log('Debug info:', {
    allBusinesses: allBusinesses.length,
    filteredBusinesses: filteredBusinesses.length,
    searchTerm: `"${searchTerm}"`,
    selectedCategory,
    selectedProvince,
    currentPage,
    businessesPerPage,
    totalPages,
    currentBusinesses: currentBusinesses.length
  });

  // Auto-scroll featured businesses every 5 seconds
  useEffect(() => {
    if (featuredBusinesses.length > 1) {
      const interval = setInterval(() => {
        setFeaturedSlideIndex(prev => (prev + 1) % featuredBusinesses.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [featuredBusinesses.length]);

  // Videos are now manual-only (no auto-scroll)
  // useEffect(() => {
  //   if (featuredVideos.length > 1) {
  //     const interval = setInterval(() => {
  //       setVideoSlideIndex(prev => (prev + 1) % featuredVideos.length);
  //     }, 6000);
  //     return () => clearInterval(interval);
  //   }
  // }, []);

  const nextFeaturedSlide = () => {
    setFeaturedSlideIndex(prev => (prev + 1) % featuredBusinesses.length);
  };

  const prevFeaturedSlide = () => {
    setFeaturedSlideIndex(prev => (prev - 1 + featuredBusinesses.length) % featuredBusinesses.length);
  };

  const nextVideoSlide = () => {
    setVideoSlideIndex(prev => (prev + 1) % featuredVideos.length);
  };

  const prevVideoSlide = () => {
    setVideoSlideIndex(prev => (prev - 1 + featuredVideos.length) % featuredVideos.length);
  };

  const BusinessCard = ({ business, featured = false, showImage = true }) => (
    <div className={`bg-white rounded-lg shadow-md overflow-hidden ${featured ? 'border-2 border-red-500' : ''} hover:shadow-lg transition-shadow`}>
      {featured && (
        <div className="bg-red-500 text-white px-4 py-2 text-sm font-semibold flex items-center">
          <Star className="w-4 h-4 mr-2" />
          Featured Business
        </div>
      )}
      
      {showImage && business.images && (
        <div className="aspect-video bg-gray-200 overflow-hidden">
          <img 
            src={business.images[0]} 
            alt={business.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{business.name}</h3>
        <p className="text-sm text-gray-600 mb-3 line-clamp-3">{business.description}</p>
        
        <div className="space-y-2 text-sm">
          <div className="flex items-center text-gray-600">
            <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
            <span className="line-clamp-1">{business.city}, {business.province}</span>
          </div>
          
          <div className="inline-block px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs mb-2">
            {business.category}
          </div>
          
          <div className="flex flex-wrap gap-2 pt-2">
            {business.phone && (
              <a 
                href={`tel:${business.phone}`}
                className="flex items-center px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs hover:bg-blue-200 transition-colors"
              >
                <Phone className="w-3 h-3 mr-1" />
                Call
              </a>
            )}
            {business.email && (
              <a 
                href={`mailto:${business.email}`}
                className="flex items-center px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs hover:bg-green-200 transition-colors"
              >
                <Mail className="w-3 h-3 mr-1" />
                Email
              </a>
            )}
            {business.website && (
              <a 
                href={business.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs hover:bg-purple-200 transition-colors"
              >
                <Globe className="w-3 h-3 mr-1" />
                Website
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">
                Indigenous Business Directory
              </h1>
            </div>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-2">
              <button 
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  viewMode === 'list' 
                    ? 'bg-red-600 text-white shadow-md' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900'
                }`}
              >
                Directory
              </button>
              <button 
                onClick={() => setViewMode('map')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  viewMode === 'map' 
                    ? 'bg-red-600 text-white shadow-md' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900'
                }`}
              >
                Map View
              </button>
            </nav>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t">
            <div className="px-4 py-2 space-y-2">
              <button 
                onClick={() => {setViewMode('list'); setMobileMenuOpen(false);}}
                className={`block w-full text-left px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                  viewMode === 'list' 
                    ? 'bg-red-600 text-white shadow-md' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Directory
              </button>
              <button 
                onClick={() => {setViewMode('map'); setMobileMenuOpen(false);}}
                className={`block w-full text-left px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                  viewMode === 'map' 
                    ? 'bg-red-600 text-white shadow-md' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Map View
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Loading State */}
      {isLoading && (
        <div className="bg-blue-100 border-l-4 border-blue-500 p-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-3"></div>
              <p className="text-sm text-blue-700">Loading Indigenous business directory...</p>
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {loadError && (
        <div className="bg-yellow-100 border-l-4 border-yellow-500 p-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <FileText className="w-5 h-5 text-yellow-600 mr-3" />
              <p className="text-sm text-yellow-700">{loadError}</p>
            </div>
          </div>
        </div>
      )}

      {/* Data Summary Banner */}
      {csvData.length > 0 && !isLoading && (
        <div className="bg-green-100 border-l-4 border-green-500 p-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <FileText className="w-5 h-5 text-green-600 mr-3" />
              <p className="text-sm text-green-700">
                <strong>{csvData.length} businesses</strong> loaded from government database. 
                Total businesses in directory: <strong>{allBusinesses.length}</strong>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Featured Business Hero Section - Slider */}
      {featuredBusinesses.length > 0 && (
        <section className="bg-gradient-to-r from-red-600 to-red-800 text-white py-8 md:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl font-bold mb-2">Featured Indigenous Businesses</h2>
              <p className="text-red-100">Discover amazing Indigenous entrepreneurs across Canada</p>
            </div>
            
            <div className="relative">
              {/* Business Cards Container */}
              <div className="overflow-hidden">
                <div 
                  className="flex transition-transform duration-500 ease-in-out"
                  style={{ transform: `translateX(-${featuredSlideIndex * 100}%)` }}
                >
                  {featuredBusinesses.map((business, index) => (
                    <div key={business.id} className="w-full flex-shrink-0 px-2">
                      <div className="max-w-2xl mx-auto">
                        <BusinessCard business={business} featured={true} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Navigation Arrows */}
              {featuredBusinesses.length > 1 && (
                <>
                  <button
                    onClick={prevFeaturedSlide}
                    className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full p-2 transition-all"
                  >
                    <ChevronLeft className="w-6 h-6 text-white" />
                  </button>
                  <button
                    onClick={nextFeaturedSlide}
                    className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full p-2 transition-all"
                  >
                    <ChevronRight className="w-6 h-6 text-white" />
                  </button>
                </>
              )}

              {/* Dots Indicator */}
              {featuredBusinesses.length > 1 && (
                <div className="flex justify-center mt-6 space-x-2">
                  {featuredBusinesses.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setFeaturedSlideIndex(index)}
                      className={`w-2 h-2 rounded-full transition-all ${
                        index === featuredSlideIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Video Gallery Section - Slider */}
      <section className="py-8 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Indigenous Entrepreneur Stories</h2>
          
          <div className="relative">
            {/* Video Container */}
            <div className="overflow-hidden rounded-lg">
              <div 
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${videoSlideIndex * 100}%)` }}
              >
                {featuredVideos.map((video, index) => (
                  <div key={video.id} className="w-full flex-shrink-0 px-2">
                    <div className="max-w-4xl mx-auto">
                      <div className="bg-gray-100 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                        <div className="video-container">
                          <iframe
                            src={`https://www.youtube.com/embed/${video.videoId}`}
                            title={video.title}
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          ></iframe>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation Arrows */}
            {featuredVideos.length > 1 && (
              <>
                <button
                  onClick={prevVideoSlide}
                  className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-gray-800 bg-opacity-60 hover:bg-opacity-80 rounded-full p-3 transition-all"
                >
                  <ChevronLeft className="w-6 h-6 text-white" />
                </button>
                <button
                  onClick={nextVideoSlide}
                  className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-gray-800 bg-opacity-60 hover:bg-opacity-80 rounded-full p-3 transition-all"
                >
                  <ChevronRight className="w-6 h-6 text-white" />
                </button>
              </>
            )}

            {/* Dots Indicator */}
            {featuredVideos.length > 1 && (
              <div className="flex justify-center mt-6 space-x-2">
                {featuredVideos.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setVideoSlideIndex(index)}
                    className={`w-3 h-3 rounded-full transition-all ${
                      index === videoSlideIndex ? 'bg-red-600' : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="py-6 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search businesses, services, or locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-base"
            />
          </div>

          {/* Filter Toggle and Info */}
          <div className="space-y-4 mb-4">
            {/* Filter Button and Sort Row */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <Filter className="w-4 h-4 mr-2" />
                  Filters
                </button>
                
                {/* Results count - mobile */}
                <div className="sm:hidden text-sm text-gray-600">
                  <span className="font-medium">{filteredBusinesses.length}</span> found
                </div>
              </div>
              
              {/* Sort dropdown */}
              <div className="flex items-center gap-3">
                <label htmlFor="sort" className="text-sm text-gray-600 font-medium">
                  Sort by:
                </label>
                <select
                  id="sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent bg-white"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="a-z">A to Z</option>
                  <option value="z-a">Z to A</option>
                </select>
              </div>
            </div>
            
            {/* Results count - desktop */}
            <div className="hidden sm:block text-center">
              <p className="text-sm text-gray-600">
                <span className="font-medium">{filteredBusinesses.length}</span> businesses found
              </p>
            </div>
            
            {/* Mobile showing info */}
            <div className="sm:hidden text-center">
              <p className="text-xs text-gray-500">
                Showing {startIndex + 1}-{Math.min(endIndex, filteredBusinesses.length)} of {filteredBusinesses.length}
              </p>
            </div>
            
            {/* Desktop showing info */}
            <div className="hidden sm:block text-center">
              <p className="text-sm text-gray-500">
                Showing {startIndex + 1}-{Math.min(endIndex, filteredBusinesses.length)} of {filteredBusinesses.length} businesses
              </p>
            </div>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Province</label>
                <select
                  value={selectedProvince}
                  onChange={(e) => setSelectedProvince(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500"
                >
                  {provinces.map(province => (
                    <option key={province} value={province}>{province}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Business Listings */}
      <main className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {viewMode === 'map' ? (
            <div className="bg-gray-200 rounded-lg h-96 flex items-center justify-center">
              <div className="text-center">
                <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Interactive map will be implemented here</p>
                <p className="text-sm text-gray-500">Showing {currentBusinesses.length} businesses on this page</p>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentBusinesses.map(business => (
                  <BusinessCard key={business.id} business={business} showImage={false} />
                ))}
              </div>

              {/* Modern Responsive Pagination */}
              {totalPages > 1 && (
                <div className="mt-12 space-y-6">
                  {/* Page info - Mobile */}
                  <div className="text-center">
                    <p className="text-sm text-gray-600">
                      Showing <span className="font-medium text-gray-900">{startIndex + 1}-{Math.min(endIndex, filteredBusinesses.length)}</span> of{' '}
                      <span className="font-medium text-gray-900">{filteredBusinesses.length}</span> businesses
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Page {currentPage} of {totalPages}
                    </p>
                  </div>

                  {/* Mobile Pagination - Simple */}
                  <div className="flex justify-center items-center space-x-3 md:hidden">
                    <button
                      onClick={prevPage}
                      disabled={currentPage === 1}
                      className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        currentPage === 1
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 shadow-sm'
                      }`}
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" />
                      Previous
                    </button>

                    <div className="flex items-center px-3 py-2 bg-red-600 text-white rounded-lg text-sm font-medium min-w-[80px] justify-center">
                      {currentPage} / {totalPages}
                    </div>

                    <button
                      onClick={nextPage}
                      disabled={currentPage === totalPages}
                      className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        currentPage === totalPages
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 shadow-sm'
                      }`}
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </button>
                  </div>

                  {/* Desktop Pagination - Full */}
                  <div className="hidden md:flex justify-center items-center space-x-2">
                    {/* Previous button */}
                    <button
                      onClick={prevPage}
                      disabled={currentPage === 1}
                      className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        currentPage === 1
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 hover:border-gray-400 shadow-sm hover:shadow'
                      }`}
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" />
                      Previous
                    </button>

                    {/* Page numbers */}
                    <div className="flex items-center space-x-1">
                      {/* First page + ellipsis logic */}
                      {currentPage > 3 && (
                        <>
                          <button
                            onClick={() => goToPage(1)}
                            className="px-3 py-2 rounded-lg text-sm font-medium bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 shadow-sm hover:shadow"
                          >
                            1
                          </button>
                          {currentPage > 4 && (
                            <span className="px-2 py-2 text-gray-400 text-sm">
                              ···
                            </span>
                          )}
                        </>
                      )}

                      {/* Pages around current page */}
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        const pageNumber = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                        if (pageNumber > totalPages) return null;
                        
                        return (
                          <button
                            key={pageNumber}
                            onClick={() => goToPage(pageNumber)}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                              pageNumber === currentPage
                                ? 'bg-red-600 text-white shadow-md'
                                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 hover:border-gray-400 shadow-sm hover:shadow'
                            }`}
                          >
                            {pageNumber}
                          </button>
                        );
                      })}

                      {/* Last page + ellipsis logic */}
                      {currentPage < totalPages - 2 && (
                        <>
                          {currentPage < totalPages - 3 && (
                            <span className="px-2 py-2 text-gray-400 text-sm">
                              ···
                            </span>
                          )}
                          <button
                            onClick={() => goToPage(totalPages)}
                            className="px-3 py-2 rounded-lg text-sm font-medium bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 shadow-sm hover:shadow"
                          >
                            {totalPages}
                          </button>
                        </>
                      )}
                    </div>

                    {/* Next button */}
                    <button
                      onClick={nextPage}
                      disabled={currentPage === totalPages}
                      className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        currentPage === totalPages
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 hover:border-gray-400 shadow-sm hover:shadow'
                      }`}
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </button>
                  </div>

                  {/* Quick jump - Desktop only */}
                  {totalPages > 10 && (
                    <div className="hidden md:flex justify-center items-center space-x-3 pt-4 border-t border-gray-200">
                      <span className="text-sm text-gray-600">Quick jump:</span>
                      <div className="flex items-center space-x-2">
                        <input
                          type="number"
                          min="1"
                          max={totalPages}
                          value={currentPage}
                          onChange={(e) => {
                            const page = parseInt(e.target.value);
                            if (page >= 1 && page <= totalPages) {
                              goToPage(page);
                            }
                          }}
                          className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm text-center focus:ring-2 focus:ring-red-500 focus:border-transparent"
                          placeholder="Page"
                        />
                        <span className="text-sm text-gray-500">of {totalPages}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {currentBusinesses.length === 0 && filteredBusinesses.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No businesses found matching your criteria.</p>
              <p className="text-gray-400 text-sm mt-2">Try adjusting your search or filters.</p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-300">
            Supporting Indigenous businesses across Canada
          </p>
          <p className="text-gray-400 text-sm mt-2">
            Built with respect for Indigenous entrepreneurs and communities
          </p>
        </div>
      </footer>
    </div>
  );
};

export default IndigenousBusinessDirectory;