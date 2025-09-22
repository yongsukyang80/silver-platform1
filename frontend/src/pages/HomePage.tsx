import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  MagnifyingGlassIcon, 
  StarIcon, 
  MapPinIcon,
  CheckBadgeIcon,
  HeartIcon,
  UserGroupIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/search');
    }
  };

  const features = [
    {
      icon: CheckBadgeIcon,
      title: '검증된 요양원',
      description: '정부 인증을 받은 검증된 요양원만 엄선하여 제공합니다.',
    },
    {
      icon: HeartIcon,
      title: '맞춤형 매칭',
      description: '어르신의 상태와 가족의 요구사항에 맞는 최적의 요양원을 찾아드립니다.',
    },
    {
      icon: UserGroupIcon,
      title: '실제 후기',
      description: '실제 이용자들의 생생한 후기를 통해 올바른 선택을 도와드립니다.',
    },
    {
      icon: ShieldCheckIcon,
      title: '안전한 예약',
      description: '투명하고 안전한 예약 시스템으로 안심하고 이용하실 수 있습니다.',
    },
  ];

  const popularInstitutions = [
    {
      id: '1',
      name: '서울사랑요양원',
      address: '서울시 강남구',
      rating: 4.8,
      reviewCount: 127,
      image: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
      verified: true,
    },
    {
      id: '2',
      name: '행복한집요양원',
      address: '경기도 성남시',
      rating: 4.7,
      reviewCount: 89,
      image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
      verified: true,
    },
    {
      id: '3',
      name: '따뜻한돌봄요양원',
      address: '부산시 해운대구',
      rating: 4.9,
      reviewCount: 156,
      image: 'https://images.unsplash.com/photo-1512678080530-7760d81faba6?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
      verified: true,
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-50 to-secondary-50 py-20 lg:py-32">
        <div className="container-xl">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              믿을 수 있는 요양원을
              <br />
              <span className="gradient-text">쉽고 빠르게</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
              전국 검증된 요양원 정보를 한눈에 비교하고, 어르신께 가장 적합한 곳을 찾아보세요.
              실제 이용후기와 전문가 평가로 현명한 선택을 도와드립니다.
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                    <MagnifyingGlassIcon className="h-6 w-6 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="지역, 요양원 이름으로 검색해보세요..."
                    className="block w-full pl-14 pr-4 py-4 text-lg border border-gray-300 rounded-2xl shadow-soft focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-2">
                    <button
                      type="submit"
                      className="btn btn-primary btn-lg rounded-xl"
                    >
                      검색하기
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Quick Stats */}
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary-600">1,250+</div>
                <div className="text-gray-600">검증된 요양원</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary-600">15,000+</div>
                <div className="text-gray-600">실제 이용후기</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary-600">98%</div>
                <div className="text-gray-600">만족도</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container-xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              왜 실버케어를 선택해야 할까요?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              어르신과 가족 모두가 안심할 수 있는 최고의 요양원 매칭 서비스입니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center group">
                <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-primary-200 transition-colors">
                  <feature.icon className="h-8 w-8 text-primary-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Institutions Section */}
      <section className="py-20 bg-gray-50">
        <div className="container-xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              인기 요양원
            </h2>
            <p className="text-lg text-gray-600">
              많은 분들이 선택하신 인기 요양원들을 확인해보세요.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {popularInstitutions.map((institution) => (
              <div
                key={institution.id}
                className="bg-white rounded-2xl shadow-soft overflow-hidden hover:shadow-soft-xl transition-shadow duration-300 cursor-pointer"
                onClick={() => navigate(`/institutions/${institution.id}`)}
              >
                <div className="aspect-video relative">
                  <img
                    src={institution.image}
                    alt={institution.name}
                    className="w-full h-full object-cover"
                  />
                  {institution.verified && (
                    <div className="absolute top-4 left-4">
                      <div className="bg-white rounded-full px-3 py-1 flex items-center space-x-1 shadow-sm">
                        <CheckBadgeIcon className="h-4 w-4 text-primary-600" />
                        <span className="text-sm font-medium text-gray-900">검증완료</span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {institution.name}
                  </h3>
                  <div className="flex items-center text-gray-600 mb-3">
                    <MapPinIcon className="h-4 w-4 mr-1" />
                    <span className="text-sm">{institution.address}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <StarIcon className="h-5 w-5 text-yellow-400 fill-current" />
                      <span className="text-lg font-semibold text-gray-900 ml-1">
                        {institution.rating}
                      </span>
                      <span className="text-sm text-gray-500 ml-1">
                        ({institution.reviewCount})
                      </span>
                    </div>
                    <button className="btn btn-outline btn-sm">
                      자세히 보기
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <button 
              onClick={() => navigate('/search')}
              className="btn btn-primary btn-lg"
            >
              더 많은 요양원 보기
            </button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="container-xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            지금 시작하세요
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            어르신께 가장 적합한 요양원을 찾는 여정을 시작해보세요. 
            무료로 이용하실 수 있습니다.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => navigate('/search')}
              className="btn bg-white text-primary-600 hover:bg-gray-100 btn-lg"
            >
              요양원 찾기
            </button>
            <button 
              onClick={() => navigate('/auth/register')}
              className="btn btn-outline border-white text-white hover:bg-white hover:text-primary-600 btn-lg"
            >
              회원가입
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
