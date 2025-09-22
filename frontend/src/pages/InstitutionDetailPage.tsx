import { useParams } from 'react-router-dom';

export default function InstitutionDetailPage() {
  const { id } = useParams();
  
  return (
    <div className="container-xl py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">요양원 상세 정보</h1>
      <p className="text-gray-600">요양원 ID: {id} (준비 중)</p>
    </div>
  );
}
