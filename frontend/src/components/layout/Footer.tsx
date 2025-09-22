import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    '서비스': [
      { name: '요양원 찾기', href: '/search' },
      { name: '이용 가이드', href: '/guide' },
      { name: '요금 안내', href: '/pricing' },
    ],
    '고객지원': [
      { name: '자주 묻는 질문', href: '/faq' },
      { name: '고객센터', href: '/support' },
      { name: '문의하기', href: '/contact' },
    ],
    '회사': [
      { name: '회사 소개', href: '/about' },
      { name: '채용 정보', href: '/careers' },
      { name: '보도자료', href: '/press' },
    ],
    '법적 고지': [
      { name: '이용약관', href: '/terms' },
      { name: '개인정보처리방침', href: '/privacy' },
      { name: '쿠키 정책', href: '/cookies' },
    ],
  };

  return (
    <footer className="bg-gray-50 border-t border-gray-200">
      <div className="container-xl">
        <div className="py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {Object.entries(footerLinks).map(([category, links]) => (
              <div key={category}>
                <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">
                  {category}
                </h3>
                <ul className="space-y-3">
                  {links.map((link) => (
                    <li key={link.name}>
                      <Link
                        to={link.href}
                        className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">S</span>
              </div>
              <span className="text-lg font-bold text-gray-900">실버케어</span>
            </div>

            <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-6 text-sm text-gray-500">
              <p>&copy; {currentYear} 실버케어. All rights reserved.</p>
              <div className="flex space-x-4">
                <span>사업자등록번호: 123-45-67890</span>
                <span>대표: 홍길동</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
